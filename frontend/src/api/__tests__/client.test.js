/**
 * Tests du client HTTP : ajout du jeton, renouvellement automatique de la session.
 * Le réseau est remplacé par un faux « adaptateur » axios qui répond ce qu'on veut.
 */
import { AxiosError } from "axios";
import api, { refreshAccessToken, setAccessToken, setSessionExpiredHandler } from "../client";

/** Installe un faux serveur : `handler(config)` renvoie { status, data }. */
function fakeServer(handler) {
  const calls = [];
  api.defaults.adapter = async (config) => {
    calls.push({ url: config.url, headers: { ...config.headers } });
    const { status, data } = await handler(config);
    const response = { status, data, statusText: "", headers: {}, config };
    if (status >= 400) {
      throw new AxiosError(`Erreur ${status}`, "ERR_BAD_REQUEST", config, null, response);
    }
    return response;
  };
  return calls;
}

beforeEach(() => {
  setAccessToken(null);
  setSessionExpiredHandler(() => {});
});

it("ajoute l'access token à chaque requête", async () => {
  const calls = fakeServer(() => ({ status: 200, data: {} }));
  setAccessToken("jeton-1");

  await api.get("/posts");

  expect(calls[0].headers.Authorization).toBe("Bearer jeton-1");
});

it("renouvelle la session sur un 401 puis rejoue la requête", async () => {
  const calls = fakeServer((config) => {
    if (config.url === "/auth/refresh") return { status: 200, data: { accessToken: "jeton-2" } };
    const isNewToken = config.headers.Authorization === "Bearer jeton-2";
    return isNewToken ? { status: 200, data: ["post"] } : { status: 401, data: {} };
  });
  setAccessToken("jeton-expire");

  const response = await api.get("/posts");

  expect(response.data).toEqual(["post"]);
  expect(calls.map((call) => call.url)).toEqual(["/posts", "/auth/refresh", "/posts"]);
  // Le renouvellement passe par le cookie : l'en-tête du mode cookie est envoyé.
  expect(calls[1].headers["X-Auth-Mode"]).toBe("cookie");
});

it("ne lance qu'un seul renouvellement pour plusieurs requêtes simultanées", async () => {
  const calls = fakeServer((config) => {
    if (config.url === "/auth/refresh") return { status: 200, data: { accessToken: "neuf" } };
    return config.headers.Authorization === "Bearer neuf"
      ? { status: 200, data: {} }
      : { status: 401, data: {} };
  });
  setAccessToken("vieux");

  await Promise.all([api.get("/a"), api.get("/b"), api.get("/c")]);

  expect(calls.filter((call) => call.url === "/auth/refresh")).toHaveLength(1);
});

it("prévient le store quand la session ne peut plus être renouvelée", async () => {
  fakeServer(() => ({ status: 401, data: { message: "Session expirée" } }));
  const onExpired = jest.fn();
  setSessionExpiredHandler(onExpired);
  setAccessToken("vieux");

  await expect(api.get("/posts")).rejects.toThrow();
  expect(onExpired).toHaveBeenCalledTimes(1);
});

it("refreshAccessToken échoue proprement sans cookie (visiteur non connecté)", async () => {
  fakeServer(() => ({ status: 401, data: { message: "Aucune session active" } }));
  const onExpired = jest.fn();
  setSessionExpiredHandler(onExpired);

  await expect(refreshAccessToken()).rejects.toThrow();
  // Pas de boucle : on ne tente pas de « renouveler le renouvellement ».
  expect(onExpired).not.toHaveBeenCalled();
});
