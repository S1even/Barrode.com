/**
 * Client HTTP unique du site pour parler à l'API Barrode (la même que l'app mobile).
 *
 * Comment la session fonctionne (voir aussi backend/src/utils/refreshCookie.js) :
 *  - l'access token (valable 15 min) est gardé EN MÉMOIRE, dans une simple
 *    variable : jamais dans localStorage, où un script malveillant pourrait le lire ;
 *  - le refresh token est dans un cookie httpOnly : le navigateur l'envoie tout
 *    seul aux routes /api/auth, et le JavaScript ne peut pas le lire ;
 *  - quand une requête répond 401 (access token expiré), on demande un nouveau
 *    jeton UNE fois, puis on rejoue la requête. L'utilisateur ne voit rien.
 */
import axios from "axios";

/** En-tête qui demande à l'API le « mode cookie » (réservé au site web). */
export const COOKIE_MODE_HEADERS = { "X-Auth-Mode": "cookie" };

// Adresse de l'API. Vide par défaut : le site appelle alors "/api" sur sa propre
// adresse (proxy de développement de React en local, réécriture Vercel en production).
const API_BASE_URL = (process.env.REACT_APP_API_BASE_URL || "").replace(/\/+$/, "");

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true, // envoie le cookie de session si l'API est sur une autre adresse
  timeout: 15000,
});

let accessToken = null;
let refreshPromise = null;
let onSessionExpired = () => {};

export function setAccessToken(token) {
  accessToken = token;
}

/** Fonction appelée quand la session ne peut plus être renouvelée (enregistrée par le store). */
export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

/**
 * Demande un nouvel access token grâce au cookie de session.
 * Si plusieurs requêtes échouent en même temps, elles attendent toutes le même
 * renouvellement (sinon le premier invaliderait le cookie des suivants).
 */
export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = api
      .post("/auth/refresh", null, { headers: COOKIE_MODE_HEADERS, skipSessionRefresh: true })
      .then(({ data }) => {
        accessToken = data.accessToken;
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Avant chaque requête : on ajoute l'access token s'il existe.
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Après chaque réponse : sur un 401, on renouvelle la session puis on rejoue la requête.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const shouldRefresh =
      response?.status === 401 && config && !config.skipSessionRefresh && !config.alreadyRetried;
    if (!shouldRefresh) throw error;

    try {
      await refreshAccessToken();
    } catch {
      accessToken = null;
      onSessionExpired();
      throw error;
    }
    return api({ ...config, alreadyRetried: true });
  }
);

export default api;
