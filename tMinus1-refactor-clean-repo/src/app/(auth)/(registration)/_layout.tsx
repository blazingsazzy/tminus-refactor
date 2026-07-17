import { AppHeader } from "@shared/components/app-header";
import { Stack } from "expo-router";

export default function RegistrationLayout() {
  return (
    <Stack
      screenOptions={{
        header: (props) => <AppHeader onlyShowBackButton {...props} />,
      }}
    >
      <Stack.Screen name="mobile" options={{ title: "Sign Up" }} />
      <Stack.Screen name="account-created" options={{ headerShown: false }} />
      <Stack.Screen name="otp" options={{ title: "Verification" }} />
    </Stack>
  );
}
