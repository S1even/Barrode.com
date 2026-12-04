import sessionReducer, {
  followUser,
  login,
  restoreSession,
  selectIsFollowing,
  sessionExpired,
  unfollowUser,
} from "../sessionSlice";

const me = { id: "moi", pseudo: "steven", stats: { followingCount: 1, followersCount: 0 } };

function connectedState() {
  return sessionReducer(undefined, login.fulfilled({ user: me, followingIds: ["léa"] }, "r", {}));
}

it("démarre en vérification de session", () => {
  expect(sessionReducer(undefined, { type: "init" }).status).toBe("checking");
});

it("passe en visiteur quand aucune session n'existe", () => {
  const state = sessionReducer(undefined, restoreSession.rejected(null, "r"));
  expect(state.status).toBe("anonymous");
});

it("garde l'utilisateur et ses abonnements après la connexion", () => {
  const state = connectedState();
  expect(state.status).toBe("authenticated");
  expect(selectIsFollowing("léa")({ session: state })).toBe(true);
});

it("met à jour les abonnements et le compteur", () => {
  let state = sessionReducer(connectedState(), followUser.fulfilled("tom", "r", "tom"));
  expect(state.followingIds).toEqual(["léa", "tom"]);
  expect(state.user.stats.followingCount).toBe(2);

  state = sessionReducer(state, unfollowUser.fulfilled("léa", "r", "léa"));
  expect(state.followingIds).toEqual(["tom"]);
  expect(state.user.stats.followingCount).toBe(1);
});

it("déconnecte l'utilisateur quand la session expire", () => {
  const state = sessionReducer(connectedState(), sessionExpired());
  expect(state).toMatchObject({ status: "anonymous", user: null, followingIds: [] });
});
