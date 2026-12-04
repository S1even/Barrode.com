/**
 * Appels de l'API des utilisateurs (/api/users). Toutes ces routes demandent d'être connecté.
 */
import api from "./client";

/** Mon profil complet (avec email et statistiques). */
export async function getMe() {
  const { data } = await api.get("/users/me");
  return data;
}

/** Modifie mon pseudo et/ou ma bio. Renvoie mon profil à jour. */
export async function updateMe(changes) {
  const { data } = await api.patch("/users/me", changes);
  return data;
}

/** Remplace ma photo de profil. Renvoie mon profil à jour. */
export async function updatePicture(file) {
  const form = new FormData();
  form.append("picture", file);
  const { data } = await api.put("/users/me/picture", form);
  return data;
}

/** Quelques comptes que je ne suis pas encore. */
export async function getSuggestions() {
  const { data } = await api.get("/users/suggestions");
  return data;
}

/** Abonnés d'un utilisateur (une page). */
export async function listFollowers(userId, { page = 1, limit = 50 } = {}) {
  const { data } = await api.get(`/users/${userId}/followers`, { params: { page, limit } });
  return data;
}

/** Abonnements d'un utilisateur (une page). */
export async function listFollowing(userId, { page = 1, limit = 50 } = {}) {
  const { data } = await api.get(`/users/${userId}/following`, { params: { page, limit } });
  return data;
}

/**
 * Identifiants de TOUS les comptes suivis par un utilisateur (toutes les pages).
 * Sert à afficher « Suivre » ou « Abonné » à côté de chaque auteur.
 */
export async function getAllFollowingIds(userId) {
  const ids = [];
  let page = 1;
  let hasMore = true;
  while (hasMore) {
    const result = await listFollowing(userId, { page });
    ids.push(...result.items.map((user) => user.id));
    hasMore = result.hasMore;
    page += 1;
  }
  return ids;
}

export async function follow(userId) {
  const { data } = await api.post(`/users/${userId}/follow`);
  return data; // { following: true, followersCount }
}

export async function unfollow(userId) {
  const { data } = await api.delete(`/users/${userId}/follow`);
  return data; // { following: false, followersCount }
}
