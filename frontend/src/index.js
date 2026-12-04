import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import App from "./App";
import { createStore } from "./store";
import { restoreSession } from "./store/sessionSlice";

const store = createStore();

// Au chargement : si le navigateur a encore un cookie de session valide,
// l'utilisateur est reconnecté sans retaper son mot de passe.
store.dispatch(restoreSession());

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <App />
      </Provider>
    </BrowserRouter>
  </React.StrictMode>
);
