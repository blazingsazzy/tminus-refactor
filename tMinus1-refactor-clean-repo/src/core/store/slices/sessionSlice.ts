import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { User } from "@shared/types";
import { AppStore, AppStoreKeys } from "@services/storage/storage";
import { api } from "@services/api/api";
import { userApi } from "@features/settings/api/userApi";

export interface TwoFactorState {
  enabled: boolean;
  recoveryCodes: string[];
  recoveryCodeCount: number;
}

export const hydrateSession = createAsyncThunk(
  "session/hydrate",
  async (_, { dispatch }) => {
    try {
      const onboarded = await AppStore.getItem(
        AppStoreKeys.ONBOARDING_COMPLETE,
      );
      const token = await AppStore.getItem(AppStoreKeys.AUTH_TOKEN);
      const refreshToken = await AppStore.getItem(AppStoreKeys.REFRESH_TOKEN);

      // Hydrate 2FA
      const twoFaEnabled = await AppStore.getItem(AppStoreKeys.TWO_FA_ENABLED);
      const recoveryCodes = await AppStore.getItem(AppStoreKeys.RECOVERY_CODES);
      const recoveryCodeCount = await AppStore.getItem(AppStoreKeys.RECOVERY_CODE_COUNT);

      const twoFactor = {
        enabled: twoFaEnabled === "true",
        recoveryCodes: recoveryCodes ? JSON.parse(recoveryCodes) : [],
        recoveryCodeCount: recoveryCodeCount ? parseInt(recoveryCodeCount, 10) : 0,
      };

      if (token) {
        dispatch(setToken(token));
        if (refreshToken) dispatch(setRefreshToken(refreshToken));
        try {
          const { data: user } = await dispatch(
            (api.endpoints as any).getMe.initiate(),
          ).unwrap();
          return {
            isOnboardingComplete: onboarded === "true",
            token,
            refreshToken,
            user,
            twoFactor,
          };
        } catch {
          return {
            isOnboardingComplete: onboarded === "true",
            token: null,
            refreshToken: null,
            twoFactor,
          };
        }
      }
      return {
        isOnboardingComplete: onboarded === "true",
        token: null,
        refreshToken: null,
        twoFactor,
      };
    } catch (e) {
      console.error(e);
      return {
        isOnboardingComplete: false,
        token: null,
        refreshToken: null,
        twoFactor: { enabled: false, recoveryCodes: [], recoveryCodeCount: 0 },
      };
    }
  },
);

export const refreshSession = createAsyncThunk(
  "session/refresh",
  async (_, { dispatch }) => {
    try {
      const token = await AppStore.getItem(AppStoreKeys.AUTH_TOKEN);
      const refreshToken = await AppStore.getItem(AppStoreKeys.REFRESH_TOKEN);

      // Hydrate 2FA
      const twoFaEnabled = await AppStore.getItem(AppStoreKeys.TWO_FA_ENABLED);
      const recoveryCodes = await AppStore.getItem(AppStoreKeys.RECOVERY_CODES);
      const recoveryCodeCount = await AppStore.getItem(AppStoreKeys.RECOVERY_CODE_COUNT);

      const twoFactor = {
        enabled: twoFaEnabled === "true",
        recoveryCodes: recoveryCodes ? JSON.parse(recoveryCodes) : [],
        recoveryCodeCount: recoveryCodeCount ? parseInt(recoveryCodeCount, 10) : 0,
      };

      if (token) {
        dispatch(setToken(token));
        if (refreshToken) dispatch(setRefreshToken(refreshToken));
        try {
          const { data: user } = await dispatch(
            (api.endpoints as any).getMe.initiate(),
          ).unwrap();
          return {
            token,
            refreshToken,
            user,
            twoFactor,
          };
        } catch {
          return {
            token: null,
            refreshToken: null,
            twoFactor,
          };
        }
      }
      return {
        token: null,
        refreshToken: null,
        twoFactor,
      };
    } catch (e) {
      console.error(e);
      return {
        token: null,
        refreshToken: null,
        twoFactor: { enabled: false, recoveryCodes: [], recoveryCodeCount: 0 },
      };
    }
  },
);

export const completeOnboarding = createAsyncThunk(
  "session/completeOnboarding",
  async () => {
    try {
      await AppStore.setItem(AppStoreKeys.ONBOARDING_COMPLETE, "true");
    } catch (e) {
      console.log(e);
    }
    return true;
  },
);

export const setCredentials = createAsyncThunk(
  "session/setCredentials",
  async ({ user, token, refreshToken }: { user: User; token: string; refreshToken?: string }) => {
    try {
      await AppStore.setItem(AppStoreKeys.AUTH_TOKEN, token);
      if (refreshToken) {
        await AppStore.setItem(AppStoreKeys.REFRESH_TOKEN, refreshToken);
      }
    } catch (e) {
      console.error(e);
    }
    return { user, token, refreshToken };
  },
);

export const saveTwoFactor = createAsyncThunk(
  "session/saveTwoFactor",
  async (twoFactor: TwoFactorState) => {
    try {
      await AppStore.setItems([
        { key: AppStoreKeys.TWO_FA_ENABLED, value: String(twoFactor.enabled) },
        {
          key: AppStoreKeys.RECOVERY_CODES,
          value: JSON.stringify(twoFactor.recoveryCodes),
        },
        {
          key: AppStoreKeys.RECOVERY_CODE_COUNT,
          value: String(twoFactor.recoveryCodeCount),
        },
      ]);
    } catch (e) {
      console.error(e);
    }
    return twoFactor;
  },
);

export const clearTwoFactor = createAsyncThunk(
  "session/clearTwoFactor",
  async () => {
    try {
      await AppStore.removeItems([
        AppStoreKeys.TWO_FA_ENABLED,
        AppStoreKeys.RECOVERY_CODES,
        AppStoreKeys.RECOVERY_CODE_COUNT,
      ]);
    } catch (e) {
      console.error(e);
    }
    return;
  },
);

export const logout = createAsyncThunk(
  "session/logout",
  async (_, { getState, dispatch }) => {
    const state = getState() as { session: SessionState };
    const pushToken = state.session.pushToken;

    if (pushToken) {
      try {
        await dispatch(userApi.endpoints.deleteDevice.initiate(pushToken)).unwrap();
        console.log("Device push token deleted successfully on logout");
      } catch (e) {
        console.error("Failed to delete device token on logout:", e);
      }
    }

    try {
      await AppStore.removeItems([
        AppStoreKeys.AUTH_TOKEN,
        AppStoreKeys.REFRESH_TOKEN,
        AppStoreKeys.TWO_FA_ENABLED,
        AppStoreKeys.RECOVERY_CODES,
        AppStoreKeys.RECOVERY_CODE_COUNT,
      ]);
    } catch (e) {
      console.error(e);
    }
    return;
  }
);

interface SessionState {
  isOnboardingComplete: boolean | undefined;
  isLoading: boolean;
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  twoFactor: TwoFactorState;
  pushToken: string | null;
}

const initialState: SessionState = {
  isOnboardingComplete: undefined,
  isLoading: true,
  user: null,
  token: null,
  refreshToken: null,
  twoFactor: {
    enabled: false,
    recoveryCodes: [],
    recoveryCodeCount: 0,
  },
  pushToken: null,
};

export const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    setToken: (state, action: PayloadAction<string | null>) => {
      state.token = action.payload;
    },
    setRefreshToken: (state, action: PayloadAction<string | null>) => {
      state.refreshToken = action.payload;
    },
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
    },
    setTwoFactor: (state, action: PayloadAction<TwoFactorState>) => {
      state.twoFactor = action.payload;
    },
    setPushToken: (state, action: PayloadAction<string | null>) => {
      state.pushToken = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateSession.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(hydrateSession.fulfilled, (state, action) => {
        state.isOnboardingComplete = action.payload.isOnboardingComplete;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.user = action.payload.user || null;
        state.twoFactor = action.payload.twoFactor;
        state.isLoading = false;
      })
      .addCase(hydrateSession.rejected, (state) => {
        state.isOnboardingComplete = false;
        state.isLoading = false;
      })
      .addCase(refreshSession.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.user = action.payload.user || null;
        state.twoFactor = action.payload.twoFactor;
      })
      .addCase(setCredentials.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken ?? null;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.isOnboardingComplete = false;
        state.twoFactor = initialState.twoFactor;
        state.pushToken = null;
      })
      .addCase(completeOnboarding.fulfilled, (state) => {
        state.isOnboardingComplete = true;
      })
      .addCase(saveTwoFactor.fulfilled, (state, action) => {
        state.twoFactor = action.payload;
      })
      .addCase(clearTwoFactor.fulfilled, (state) => {
        state.twoFactor = initialState.twoFactor;
      });
  },
});

export const { setToken, setRefreshToken, setUser, setTwoFactor, setPushToken } = sessionSlice.actions;
export default sessionSlice.reducer;
