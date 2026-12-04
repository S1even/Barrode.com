/**
 * Test du formulaire de connexion avec un vrai store Redux.
 * Seul le module d'appels à l'API est remplacé (jest.mock).
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { createStore } from "../../store";
import Form from "../Form";
import * as authApi from "../../api/auth.api";
import * as usersApi from "../../api/users.api";

jest.mock("../../api/auth.api");
jest.mock("../../api/users.api");

function renderLoginPage() {
  const store = createStore();
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Form />} />
          <Route path="/feed" element={<p>Fil d'actualité</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return store;
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText("E-mail"), "steven@barrode.dev");
  await userEvent.type(screen.getByLabelText("Mot de passe"), "MotDePasse123");
  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));
}

it("affiche le message de l'API quand la connexion est refusée", async () => {
  authApi.login.mockRejectedValue({
    response: { status: 401, data: { message: "Email ou mot de passe incorrect" } },
  });
  renderLoginPage();

  await fillAndSubmit();

  expect(await screen.findByRole("alert")).toHaveTextContent("Email ou mot de passe incorrect");
});

it("ouvre le fil d'actualité une fois connecté", async () => {
  authApi.login.mockResolvedValue({ user: { id: "moi", pseudo: "steven" }, accessToken: "jeton" });
  usersApi.getAllFollowingIds.mockResolvedValue([]);
  const store = renderLoginPage();

  await fillAndSubmit();

  expect(await screen.findByText("Fil d'actualité")).toBeInTheDocument();
  expect(store.getState().session.status).toBe("authenticated");
});
