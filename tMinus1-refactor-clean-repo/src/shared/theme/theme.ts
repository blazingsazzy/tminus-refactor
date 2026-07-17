import { DefaultTheme } from "@react-navigation/native";
import { Colors } from "./colors";

export const AppThemeDark = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.surface,
  },
};

export const AppThemeLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.onSecondary,
  },
};
