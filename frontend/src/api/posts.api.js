/**
 * Appels de l'API des posts, likes et commentaires (/api/posts).
 *
 * Format d'un post renvoyé par l'API :
 *   { id, message, pictureUrl, path, totalDistance, author: { id, pseudo, pictureUrl },
 *     likesCount, commentsCount, likedByMe, createdAt, updatedAt }
 * `path` est le tracé GPS : [[latitude, longitude], ...] (vide s'il n'y en a pas).
 */
import api from "./client";

/** Une page du fil d'actualité : { items, page, limit, hasMore }. */
export async function listPosts({ page = 1, limit = 5 } = {}) {
  const { data } = await api.get("/posts", { params: { page, limit } });
  return data;
}

/** Les posts les plus aimés. */
export async function getTrending(limit = 3) {
  const { data } = await api.get("/posts/trending", { params: { limit } });
  return data;
}

/** Un post avec ses commentaires. */
export async function getPost(postId) {
  const { data } = await api.get(`/posts/${postId}`);
  return data;
}

/**
 * Publie un post. Le formulaire est envoyé en multipart (à cause de la photo) :
 * le tracé est donc transmis sous forme de texte JSON.
 */
export async function createPost({ message, picture, path }) {
  const form = new FormData();
  form.append("message", message);
  if (picture) form.append("picture", picture);
  if (path?.length > 0) form.append("path", JSON.stringify(path));

  const { data } = await api.post("/posts", form);
  return data;
}

export async function updatePost(postId, message) {
  const { data } = await api.patch(`/posts/${postId}`, { message });
  return data;
}

export async function deletePost(postId) {
  await api.delete(`/posts/${postId}`);
}

export async function like(postId) {
  const { data } = await api.post(`/posts/${postId}/like`);
  return data; // { liked: true, likesCount }
}

export async function unlike(postId) {
  const { data } = await api.delete(`/posts/${postId}/like`);
  return data; // { liked: false, likesCount }
}

export async function addComment(postId, text) {
  const { data } = await api.post(`/posts/${postId}/comments`, { text });
  return data;
}

export async function editComment(postId, commentId, text) {
  const { data } = await api.patch(`/posts/${postId}/comments/${commentId}`, { text });
  return data;
}

export async function deleteComment(postId, commentId) {
  await api.delete(`/posts/${postId}/comments/${commentId}`);
}
