/**
 * Tests du reducer des posts : on vérifie comment l'état évolue après chaque
 * réponse de l'API (sans appeler le réseau).
 */
import postsReducer, {
  addComment,
  deleteComment,
  deletePost,
  editPost,
  loadComments,
  loadFeed,
  toggleLike,
} from "../postsSlice";
import { logout } from "../sessionSlice";

const post = (id, changes = {}) => ({
  id,
  message: `Post ${id}`,
  author: { id: "auteur", pseudo: "steven" },
  likesCount: 0,
  likedByMe: false,
  commentsCount: 0,
  ...changes,
});

/** État de départ : deux posts dans le fil, dont un aussi dans les tendances. */
function stateWithPosts() {
  const state = postsReducer(undefined, { type: "init" });
  const withFeed = postsReducer(
    state,
    loadFeed.fulfilled({ items: [post("a"), post("b")], page: 1, hasMore: true }, "r1", {})
  );
  return { ...withFeed, trending: [post("a")] };
}

it("remplace le fil avec la page 1 puis ajoute les pages suivantes sans doublon", () => {
  const state = stateWithPosts();
  const next = postsReducer(
    state,
    loadFeed.fulfilled({ items: [post("b"), post("c")], page: 2, hasMore: false }, "r2", {})
  );

  expect(next.feed.items.map((p) => p.id)).toEqual(["a", "b", "c"]);
  expect(next.feed.page).toBe(2);
  expect(next.feed.hasMore).toBe(false);
});

it("met à jour un like dans le fil ET dans les tendances", () => {
  const next = postsReducer(
    stateWithPosts(),
    toggleLike.fulfilled({ postId: "a", likedByMe: true, likesCount: 4 }, "r", post("a"))
  );

  expect(next.feed.items[0]).toMatchObject({ likedByMe: true, likesCount: 4 });
  expect(next.trending[0]).toMatchObject({ likedByMe: true, likesCount: 4 });
});

it("modifie le message d'un post", () => {
  const next = postsReducer(
    stateWithPosts(),
    editPost.fulfilled({ ...post("b"), message: "Nouveau" }, "r", { postId: "b" })
  );
  expect(next.feed.items[1].message).toBe("Nouveau");
});

it("retire un post supprimé de toutes les listes", () => {
  const next = postsReducer(stateWithPosts(), deletePost.fulfilled("a", "r", "a"));
  expect(next.feed.items.map((p) => p.id)).toEqual(["b"]);
  expect(next.trending).toEqual([]);
});

it("ajoute et supprime un commentaire en tenant le compteur à jour", () => {
  let state = postsReducer(stateWithPosts(), loadComments.fulfilled({ postId: "a", comments: [] }, "r", "a"));
  const comment = { id: "c1", postId: "a", text: "Bravo", author: { id: "x", pseudo: "léa" } };

  state = postsReducer(state, addComment.fulfilled(comment, "r", { postId: "a" }));
  expect(state.commentsByPost.a).toHaveLength(1);
  expect(state.feed.items[0].commentsCount).toBe(1);

  state = postsReducer(state, deleteComment.fulfilled({ postId: "a", commentId: "c1" }, "r", {}));
  expect(state.commentsByPost.a).toHaveLength(0);
  expect(state.feed.items[0].commentsCount).toBe(0);
});

it("oublie tout à la déconnexion", () => {
  const next = postsReducer(stateWithPosts(), logout.fulfilled(undefined, "r"));
  expect(next.feed.items).toEqual([]);
  expect(next.trending).toEqual([]);
});
