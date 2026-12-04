/**
 * Appels de l'API d'authentification (/api/auth).
 *
 * Le site envoie toujours l'en-tête du « mode cookie » : le refresh token reste
 * dans un cookie httpOnly et n'apparaît jamais dans les réponses.
 * Chaque fonction renvoie { user, accessToken, ... } (sauf logout).
 */
import api, { COOKIE_MODE_HEADERS } from "./client";

const options = { headers: COOKIE_MODE_HEADERS, skipSessionRefresh: true };

export async function login({ email, password }) {
  const { data } = await api.post("/auth/login", { email, password }, options);
  return data;
}

export async function register({ pseudo, email, password }) {
  const { data } = await api.post("/auth/register", { pseudo, email, password }, options);
  return data;
}

/** Révoque la session côté serveur et efface le cookie. */
export async function logout() {
  await api.post("/auth/logout", null, options);
}
