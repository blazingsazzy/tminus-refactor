import { OnboardingView } from "../components/OnboardingView";
import { AppScreenView } from "@shared/components/app-view";
import { useEvent } from "react-native-reanimated";

export default function Index() {
  useEvent(() => { }, []);

  return (
    <AppScreenView hasSafeArea={false}>
      <OnboardingView />
    </AppScreenView>
  );
}
