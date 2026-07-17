import { AppBottomTabBar } from "@shared/components/app-bottom-tab-bar";
import { Tabs, useSegments } from "expo-router";

export default function Layout() {
  const segments = useSegments();
  const tab = segments[segments.length - 1];

  return (
    <Tabs
      tabBar={(props) => (
        <AppBottomTabBar {...props} isLightBackground={tab === "home" || tab === "trades"} />
      )}
      screenOptions={{
        headerShown: false
      }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="markets" />
      <Tabs.Screen name="trades" />
      <Tabs.Screen name="activity" />
      <Tabs.Screen name="wallet" />
    </Tabs>
  );
}
