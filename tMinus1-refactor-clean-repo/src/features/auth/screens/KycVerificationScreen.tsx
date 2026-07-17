import KYCVerificationView, {
  KycStage,
} from "../components/KycVerificationView";
import { AppScreenView } from "@shared/components/app-view";
import { useLocalSearchParams } from "expo-router";

export default function KYCVerificationScreen() {
  const { status } = useLocalSearchParams<{ status?: string }>();
  let initialStage: KycStage | undefined = undefined;

  if (status === "pending") {
    initialStage = "resultPending";
  } else if (status === "approved") {
    initialStage = "resultSuccess";
  } else if (status === "failed" || status === "rejected") {
    initialStage = "resultFailed";
  }

  return (
    <AppScreenView hasSafeArea={false}>
      <KYCVerificationView initialStage={initialStage} />
    </AppScreenView>
  );
}
