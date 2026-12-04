/**
 * État des posts : le fil d'actualité, les tendances et les commentaires ouverts.
 *
 *   feed            le fil, chargé page par page (défilement infini)
 *   trending        les posts les plus aimés
 *   commentsByPost  commentaires déjà chargés, rangés par identifiant de post
 *
 * Un même post peut apparaître dans le fil ET dans les tendances : chaque
 * modification (like, message, commentaire...) est appliquée aux deux listes.
 */
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as postsApi from "../api/posts.api";
import { getErrorMessage } from "../api/errors";
import { logout, sessionExpired } from "./sessionSlice";

export const FEED_PAGE_SIZE = 5;

const initialState = {
  feed: { items: [], page: 0, hasMore: true, loading: false, error: null },
  trending: [],
  commentsByPost: {},
};

/** Enveloppe un appel à l'API : en cas d'échec, l'action est rejetée avec un message lisible. */
function apiThunk(type, request, options) {
  return createAsyncThunk(
    type,
    async (arg, thunkApi) => {
      try {
        return await request(arg, thunkApi);
      } catch (error) {
        return thunkApi.rejectWithValue(getErrorMessage(error));
      }
    },
    options
  );
}

// ---------------------------------------------------------------------------
// Actions asynchrones (appels à l'API)
// ---------------------------------------------------------------------------

/** Charge la page suivante du fil (ou la première avec { reset: true }). */
export const loadFeed = apiThunk(
  "posts/loadFeed",
  async ({ reset = false } = {}, { getState }) => {
    const page = reset ? 1 : getState().posts.feed.page + 1;
    return postsApi.listPosts({ page, limit: FEED_PAGE_SIZE });
  },
  {
    // Page suivante : seulement s'il en reste une et qu'aucun chargement n'est en cours.
    condition: ({ reset = false } = {}, { getState }) => {
      const { loading, hasMore } = getState().posts.feed;
      return reset || (!loading && hasMore);
    },
  }
);

export const loadTrending = apiThunk("posts/loadTrending", () => postsApi.getTrending(3));

export const createPost = apiThunk("posts/create", (data) => postsApi.createPost(data));

export const editPost = apiThunk("posts/edit", ({ postId, message }) =>
  postsApi.updatePost(postId, message)
);

export const deletePost = apiThunk("posts/delete", async (postId) => {
  await postsApi.deletePost(postId);
  return postId;
});

/** Like ou retrait du like selon l'état actuel du post. */
export const toggleLike = apiThunk("posts/toggleLike", async (post) => {
  const result = post.likedByMe ? await postsApi.unlike(post.id) : await postsApi.like(post.id);
  return { postId: post.id, likedByMe: result.liked, likesCount: result.likesCount };
});

export const loadComments = apiThunk("posts/loadComments", async (postId) => {
  const post = await postsApi.getPost(postId);
  return { postId, comments: post.comments };
});

export const addComment = apiThunk("posts/addComment", ({ postId, text }) =>
  postsApi.addComment(postId, text)
);

export const editComment = apiThunk("posts/editComment", ({ postId, commentId, text }) =>
  postsApi.editComment(postId, commentId, text)
);

export const deleteComment = apiThunk("posts/deleteComment", async ({ postId, commentId }) => {
  await postsApi.deleteComment(postId, commentId);
  return { postId, commentId };
});

// ---------------------------------------------------------------------------
// Fonctions utilitaires des reducers
// ---------------------------------------------------------------------------

/** Applique une modification à un post, dans le fil et dans les tendances. */
function updatePost(state, postId, update) {
  for (const list of [state.feed.items, state.trending]) {
    const post = list.find((item) => item.id === postId);
    if (post) update(post);
  }
}

/** Ajoute des posts à la fin du fil en ignorant ceux déjà affichés. */
function appendWithoutDuplicates(list, newPosts) {
  const knownIds = new Set(list.map((post) => post.id));
  return [...list, ...newPosts.filter((post) => !knownIds.has(post.id))];
}

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------

const postsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fil d'actualité
      .addCase(loadFeed.pending, (state) => {
        state.feed.loading = true;
        state.feed.error = null;
      })
      .addCase(loadFeed.fulfilled, (state, action) => {
        const { items, page, hasMore } = action.payload;
        state.feed.items = page === 1 ? items : appendWithoutDuplicates(state.feed.items, items);
        state.feed.page = page;
        state.feed.hasMore = hasMore;
        state.feed.loading = false;
      })
      .addCase(loadFeed.rejected, (state, action) => {
        state.feed.loading = false;
        state.feed.error = action.payload;
      })
      .addCase(loadTrending.fulfilled, (state, action) => {
        state.trending = action.payload;
      })

      // Publication, modification, suppression
      .addCase(createPost.fulfilled, (state, action) => {
        state.feed.items.unshift(action.payload);
      })
      .addCase(editPost.fulfilled, (state, action) => {
        updatePost(state, action.payload.id, (post) => {
          post.message = action.payload.message;
          post.updatedAt = action.payload.updatedAt;
        });
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.feed.items = state.feed.items.filter((post) => post.id !== action.payload);
        state.trending = state.trending.filter((post) => post.id !== action.payload);
        delete state.commentsByPost[action.payload];
      })

      // Likes
      .addCase(toggleLike.fulfilled, (state, action) => {
        const { postId, likedByMe, likesCount } = action.payload;
        updatePost(state, postId, (post) => {
          post.likedByMe = likedByMe;
          post.likesCount = likesCount;
        });
      })

      // Commentaires
      .addCase(loadComments.fulfilled, (state, action) => {
        state.commentsByPost[action.payload.postId] = action.payload.comments;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const comment = action.payload;
        const comments = state.commentsByPost[comment.postId] || [];
        state.commentsByPost[comment.postId] = [...comments, comment];
        updatePost(state, comment.postId, (post) => {
          post.commentsCount += 1;
        });
      })
      .addCase(editComment.fulfilled, (state, action) => {
        const comment = action.payload;
        const comments = state.commentsByPost[comment.postId] || [];
        state.commentsByPost[comment.postId] = comments.map((item) =>
          item.id === comment.id ? comment : item
        );
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        const { postId, commentId } = action.payload;
        const comments = state.commentsByPost[postId] || [];
        state.commentsByPost[postId] = comments.filter((item) => item.id !== commentId);
        updatePost(state, postId, (post) => {
          post.commentsCount -= 1;
        });
      })

      // Déconnexion : on oublie tout ce qui a été chargé.
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(sessionExpired, () => initialState);
  },
});

export default postsSlice.reducer;

// Sélecteurs
export const selectFeed = (state) => state.posts.feed;
export const selectTrending = (state) => state.posts.trending;
export const selectComments = (postId) => (state) => state.posts.commentsByPost[postId];
