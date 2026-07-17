import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { SectionHeader } from "../components/SectionHeader";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { useRegenerate2faCodesMutation } from "@features/auth/api/authApi";
import { useAppDispatch, useAppSelector } from "@core/store/hooks";
import { saveTwoFactor } from "@core/store/slices/sessionSlice";
import * as Clipboard from "expo-clipboard";
import { View } from "react-native";
import Toast from "react-native-toast-message";

export default function TwoFACodes() {
  const { recoveryCodes } = useAppSelector((state) => state.session.twoFactor);
  const [regenerate, { isLoading }] = useRegenerate2faCodesMutation();
  const dispatch = useAppDispatch();

  const copyCodes = () => {
    if (recoveryCodes.length === 0) return;
    Clipboard.setStringAsync(recoveryCodes.join("\n"));
    Toast.show({
      type: "success",
      text1: "Codes Copied",
      text2: "Recovery codes have been copied to clipboard.",
    });
  };

  const handleRegenerate = async () => {
    try {
      const response = await regenerate().unwrap();
      await dispatch(
        saveTwoFactor({
          enabled: true,
          recoveryCodes: response.data.recoveryCodes || [],
          recoveryCodeCount: response.data.recoveryCodeCount || 0,
        }),
      ).unwrap();
      Toast.show({
        type: "success",
        text1: "Codes Regenerated",
        text2: "Your recovery codes have been updated.",
      });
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
      <SectionHeader
        title="Recovery Codes"
        subtitle="Save these once. Each code can only be used one time."
      />

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: 16,
          marginTop: 32,
        }}
      >
        {recoveryCodes.map((code, index) => (
          <View
            key={index}
            style={{
              width: "47.5%",
              backgroundColor: Colors.background,
              borderRadius: 12,
              paddingVertical: 16,
              alignItems: "center",
            }}
          >
            <AppText
              style={{ fontSize: 16, fontFamily: "NeueMontreal-Medium" }}
            >
              {code}
            </AppText>
          </View>
        ))}
      </View>

      <View style={{ marginTop: "auto", paddingBottom: 20, gap: 12 }}>
        <AppButton onPress={copyCodes}>Copy Codes</AppButton>
        <AppButton
          variant="secondary"
          loading={isLoading}
          onPress={handleRegenerate}
        >
          Regenerate Codes
        </AppButton>
      </View>
    </AppScreenView>
  );
}
