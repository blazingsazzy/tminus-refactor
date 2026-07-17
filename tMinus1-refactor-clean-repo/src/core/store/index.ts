import { configureStore } from "@reduxjs/toolkit";
import { api } from "@services/api/api";
import authReducer from "@features/auth/api/authSlice";
import sessionReducer from "./slices/sessionSlice";
import themeReducer from "./slices/themeSlice";
import bottomSheetReducer from "./slices/bottomSheetSlice";
import registrationReducer from "@features/auth/api/registrationSlice";

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    auth: authReducer,
    session: sessionReducer,
    theme: themeReducer,
    bottomSheet: bottomSheetReducer,
    registration: registrationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
