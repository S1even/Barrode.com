/**
 * Store Redux du site : l'état partagé entre les composants.
 *   session → qui est connecté (sessionSlice.js)
 *   posts   → fil, tendances, commentaires (postsSlice.js)
 */
import { configureStore } from "@reduxjs/toolkit";
import sessionReducer, { sessionExpired } from "./sessionSlice";
import postsReducer from "./postsSlice";
import { setSessionExpiredHandler } from "../api/client";

export function createStore() {
  const store = configureStore({
    reducer: {
      session: sessionReducer,
      posts: postsReducer,
    },
  });

  // Si le client HTTP ne peut plus renouveler la session, on déconnecte l'utilisateur.
  setSessionExpiredHandler(() => store.dispatch(sessionExpired()));

  return store;
}
