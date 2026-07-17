import { TwoFAVerifyScreen } from "@/features/auth";
import { useLocalSearchParams } from "expo-router";

export default function Route() {
  const { challengeId } = useLocalSearchParams<{ challengeId: string }>();
  return <TwoFAVerifyScreen challengeId={challengeId} />;
}
