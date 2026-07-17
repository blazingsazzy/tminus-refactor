import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ThemeState {
  variant: "light" | "dark";
}

const initialState: ThemeState = {
  variant: "dark",
};

export const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<"light" | "dark">) => {
      state.variant = action.payload;
    },
  },
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;
