import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { AuthData } from '@shared/types';
import { AppStore, AppStoreKeys } from '@services/storage/storage';

// Define a partial state type to break circular dependency with RootState
interface PartialState {
  session: {
    token: string | null;
    refreshToken: string | null;
  };
}

const baseQuery = fetchBaseQuery({
  baseUrl: 'https://crypto-api-guwm.onrender.com/',
  prepareHeaders: (headers, { getState, endpoint }) => {
    const noAuthEndpoints = ['login', 'register', 'requestOtp', 'verifyOtp', 'refreshToken'];

    if (!noAuthEndpoints.includes(endpoint)) {
      const state = getState() as PartialState;
      const token = state.session.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const state = api.getState() as PartialState;
    const refreshToken = state.session.refreshToken;
    
    if (refreshToken) {
      const refreshResult = await baseQuery(
        {
          url: '/auth/refresh',
          method: 'POST',
          body: { refreshToken },
        },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        const authData = (refreshResult.data as { data: AuthData }).data;
        const newToken = authData.token || authData.accessToken;
        const newRefreshToken = authData.refreshToken;

        // store the new tokens in state using string actions to avoid circular imports
        api.dispatch({ type: 'session/setToken', payload: newToken });
        if (newRefreshToken) {
          api.dispatch({ type: 'session/setRefreshToken', payload: newRefreshToken });
        }

        // persist the new tokens
        await AppStore.setItem(AppStoreKeys.AUTH_TOKEN, newToken);
        if (newRefreshToken) {
          await AppStore.setItem(AppStoreKeys.REFRESH_TOKEN, newRefreshToken);
        }

        // retry the initial query
        result = await baseQuery(args, api, extraOptions);
      } else {
        // Force logout on failed refresh
        await clearAuthAndLogout(api.dispatch);
      }
    } else {
      await clearAuthAndLogout(api.dispatch);
    }
  }
  return result;
};

async function clearAuthAndLogout(dispatch: any) {
  dispatch({ type: 'session/logout/fulfilled' });
  await AppStore.removeItems([
    AppStoreKeys.AUTH_TOKEN,
    AppStoreKeys.REFRESH_TOKEN,
    AppStoreKeys.TWO_FA_ENABLED,
    AppStoreKeys.RECOVERY_CODES,
    AppStoreKeys.RECOVERY_CODE_COUNT,
  ]);
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({}),
});
