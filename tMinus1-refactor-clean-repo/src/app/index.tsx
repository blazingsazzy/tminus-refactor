import { Redirect } from "expo-router";
import { useAppSelector } from "@core/store/hooks";

export default function Index() {
  const { isOnboardingComplete, isLoading, token } = useAppSelector(
    (state) => state.session,
  );


  if (isLoading) {
    return null;
  }

  if (!isOnboardingComplete) {
    return <Redirect href={"/settings/onboarding"} />;
  }

  if (token) {
    return <Redirect href="/home" />;
  }

  return <Redirect href="/(auth)" />;
}
