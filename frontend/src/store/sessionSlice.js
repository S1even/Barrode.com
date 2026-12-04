/**
 * État de la session : qui est connecté, et quels comptes il suit.
 *
 *   status       "checking" au chargement du site, puis "authenticated" ou "anonymous"
 *   user         mon profil (GET /api/users/me) : id, pseudo, bio, pictureUrl, stats...
 *   followingIds identifiants des comptes que je suis (boutons « Suivre » / « Abonné »)
 */
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as authApi from "../api/auth.api";
import * as usersApi from "../api/users.api";
import { refreshAccessToken, setAccessToken } from "../api/client";
import { getErrorMessage, getFieldErrors } from "../api/errors";

const initialState = {
  status: "checking",
  user: null,
  followingIds: [],
};

/** Charge ce dont le site a besoin une fois connecté. */
async function loadSessionData(user) {
  const followingIds = await usersApi.getAllFollowingIds(user.id);
  return { user, followingIds };
}

// ---------------------------------------------------------------------------
// Actions asynchrones (appels à l'API)
// ---------------------------------------------------------------------------

/** Au chargement du site : le cookie de session permet-il de se reconnecter ? */
export const restoreSession = createAsyncThunk("session/restore", async (_, { rejectWithValue }) => {
  try {
    await refreshAccessToken();
    return await loadSessionData(await usersApi.getMe());
  } catch {
    setAccessToken(null);
    return rejectWithValue(null); // pas de session : l'utilisateur doit se connecter
  }
});

export const login = createAsyncThunk("session/login", async (credentials, { rejectWithValue }) => {
  try {
    const { user, accessToken } = await authApi.login(credentials);
    setAccessToken(accessToken);
    return await loadSessionData(user);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

/** Inscription : en cas de refus, on renvoie aussi le détail par champ. */
export const register = createAsyncThunk("session/register", async (data, { rejectWithValue }) => {
  try {
    const { user, accessToken } = await authApi.register(data);
    setAccessToken(accessToken);
    return { user, followingIds: [] };
  } catch (error) {
    return rejectWithValue({ message: getErrorMessage(error), fieldErrors: getFieldErrors(error) });
  }
});

export const logout = createAsyncThunk("session/logout", async () => {
  try {
    await authApi.logout();
  } finally {
    // Même si le serveur ne répond pas, on oublie la session côté navigateur.
    setAccessToken(null);
  }
});

export const updateBio = createAsyncThunk("session/updateBio", async (bio, { rejectWithValue }) => {
  try {
    return await usersApi.updateMe({ bio });
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updatePicture = createAsyncThunk("session/updatePicture", async (file, { rejectWithValue }) => {
  try {
    return await usersApi.updatePicture(file);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const followUser = createAsyncThunk("session/follow", async (userId, { rejectWithValue }) => {
  try {
    await usersApi.follow(userId);
    return userId;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const unfollowUser = createAsyncThunk("session/unfollow", async (userId, { rejectWithValue }) => {
  try {
    await usersApi.unfollow(userId);
    return userId;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------

function startSession(state, action) {
  state.status = "authenticated";
  state.user = action.payload.user;
  state.followingIds = action.payload.followingIds;
}

function endSession() {
  return { ...initialState, status: "anonymous" };
}

function setUser(state, action) {
  state.user = action.payload;
}

const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    /** La session a expiré pendant la navigation (le cookie n'est plus valable). */
    sessionExpired: endSession,
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, startSession)
      .addCase(restoreSession.rejected, endSession)
      .addCase(login.fulfilled, startSession)
      .addCase(register.fulfilled, startSession)
      .addCase(logout.fulfilled, endSession)
      .addCase(logout.rejected, endSession)
      .addCase(updateBio.fulfilled, setUser)
      .addCase(updatePicture.fulfilled, setUser)
      .addCase(followUser.fulfilled, (state, action) => {
        if (!state.followingIds.includes(action.payload)) {
          state.followingIds.push(action.payload);
          state.user.stats.followingCount += 1;
        }
      })
      .addCase(unfollowUser.fulfilled, (state, action) => {
        if (state.followingIds.includes(action.payload)) {
          state.followingIds = state.followingIds.filter((id) => id !== action.payload);
          state.user.stats.followingCount -= 1;
        }
      });
  },
});

export const { sessionExpired } = sessionSlice.actions;
export default sessionSlice.reducer;

// Sélecteurs : les composants lisent l'état à travers ces fonctions.
export const selectSessionStatus = (state) => state.session.status;
export const selectCurrentUser = (state) => state.session.user;
export const selectIsFollowing = (userId) => (state) => state.session.followingIds.includes(userId);
