import { getErrorMessage, getFieldErrors } from "../errors";

const apiError = (data) => ({ response: { status: 400, data } });

it("renvoie le message de l'API", () => {
  expect(getErrorMessage(apiError({ message: "Email ou mot de passe incorrect" }))).toBe(
    "Email ou mot de passe incorrect"
  );
});

it("signale un serveur injoignable", () => {
  expect(getErrorMessage(new Error("Network Error"))).toMatch(/Impossible de joindre le serveur/);
});

it("range les erreurs de validation par champ", () => {
  const error = apiError({
    message: "Données invalides",
    details: [
      { field: "pseudo", message: "Le pseudo doit contenir au moins 3 caractères" },
      { field: "email", message: "Email invalide" },
    ],
  });
  expect(getFieldErrors(error)).toEqual({
    pseudo: "Le pseudo doit contenir au moins 3 caractères",
    email: "Email invalide",
  });
});
