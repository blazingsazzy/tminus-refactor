import { ThemeProvider } from "@react-navigation/native";
import { AppThemeDark, AppThemeLight } from "@shared/theme/theme";
import { useAppDispatch, useAppSelector } from "@core/store/hooks";
import { store } from "@core/store/index";
import { hydrateSession } from "@core/store/slices/sessionSlice";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { AppToast } from "@shared/components/app-toast";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { TradeBottomSheet } from "@features/trading";

import { usePushNotifications } from "@services/notifications/usePushNotifications";

SplashScreen.preventAutoHideAsync();

function InitializationController() {
  const dispatch = useAppDispatch();
  const sessionLoading = useAppSelector((state) => state.session.isLoading);

  usePushNotifications();

  useEffect(() => {
    dispatch(hydrateSession());
  }, [dispatch]);

  const [loaded, error] = useFonts({
    NeueMontrealBold: require("../assets/fonts/NeueMontreal/NeueMontreal-Bold.otf"),
    NeueMontrealRegular: require("../assets/fonts/NeueMontreal/NeueMontreal-Regular.otf"),
    NeueMontrealLight: require("../assets/fonts/NeueMontreal/NeueMontreal-Light.otf"),
    NeueMontrealMedium: require("../assets/fonts/NeueMontreal/NeueMontreal-Medium.otf"),
  });

  useEffect(() => {
    if ((loaded && !sessionLoading) || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error, sessionLoading]);

  if (!loaded && !error) {
    return null;
  }
}

function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const variant = useAppSelector((state) => state.theme.variant);
  const theme = variant === "dark" ? AppThemeDark : AppThemeLight;
  return <ThemeProvider value={theme}>{children}</ThemeProvider>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView>
      <Provider store={store}>
        <ThemeWrapper>
          <InitializationController />
          <Stack screenOptions={{ headerShown: false }} />
          <AppToast position="top" />
        </ThemeWrapper>
        <TradeBottomSheet />
      </Provider>
    </GestureHandlerRootView>
  );
}
