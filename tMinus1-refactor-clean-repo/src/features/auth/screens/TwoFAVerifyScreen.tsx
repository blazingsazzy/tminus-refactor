import { formatErrorMessage } from "@shared/utils/helpers";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import AppOtpInput from "@shared/components/app-otp-input";
import { AppScreenView } from "@shared/components/app-view";
import { useVerify2faMutation } from "@features/auth/api/authApi";
import { useAppDispatch } from "@core/store/hooks";
import { setCredentials } from "@core/store/slices/sessionSlice";
import { useLocalSearchParams, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import Toast from "react-native-toast-message";
import { SectionHeader } from "@features/settings/components/SectionHeader";

export default function TwoFAVerify({ challengeId: propChallengeId }: { challengeId?: string }) {
  const params = useLocalSearchParams<{ challengeId: string }>();
  const challengeId = propChallengeId ?? params.challengeId;
  const [verify, { isLoading }] = useVerify2faMutation();
  const dispatch = useAppDispatch();
  const [code, setCode] = useState("");

  const handleVerify = async () => {
    if (code.length < 6 || !challengeId) return;
    try {
      const response = await verify({ challengeId, code }).unwrap();

      // @ts-ignore
      const { token, user, refreshToken } = response.data;
      await dispatch(setCredentials({ user, token, refreshToken })).unwrap();
      router.replace("/home");
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({ type: "error", text1: error.error, text2: error.message });
    }
  };

  return (
    <AppScreenView
      header={<AppHeader onlyShowBackButton />}
      hasSafeArea={false}
      padding={{ horizontal: 20 }}
    >
      <View style={{ marginTop: 20 }}>
        <SectionHeader
          title="2FA Verification"
          subtitle="Enter the 6-digit code from your authenticator app to verify your identity."
        />
      </View>

      <View style={{ marginTop: 40 }}>
        <AppOtpInput
          numberOfDigits={6}
          label="Authenticator code"
          onFilled={setCode}
        />
      </View>

      <View style={{ marginTop: "auto", paddingBottom: 20 }}>
        <AppButton
          disabled={code.length < 6 || isLoading}
          loading={isLoading}
          onPress={handleVerify}
        >
          Verify
        </AppButton>
      </View>
    </AppScreenView>
  );
}
