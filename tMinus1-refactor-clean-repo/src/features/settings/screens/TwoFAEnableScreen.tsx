import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { SectionHeader } from "../components/SectionHeader";
import { Property1CopySvg } from "@shared/components/icons";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import AppOtpInput from "@shared/components/app-otp-input";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { useEnable2faMutation, useSetup2faMutation } from "@features/auth/api/authApi";
import { useAppDispatch } from "@core/store/hooks";
import { refreshSession, saveTwoFactor } from "@core/store/slices/sessionSlice";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import QRCodeStyled from "react-native-qrcode-styled";
import Toast from "react-native-toast-message";

export default function TwoFAEnable() {
  const [setup, { data }] = useSetup2faMutation();
  const [enable, { isLoading: loading }] = useEnable2faMutation();
  const dispatch = useAppDispatch();
  const [code, setCode] = useState("");

  useEffect(() => {
    setup();
  }, [setup]);

  const copySecret = () => {
    if (!data?.data.secret) return;
    Clipboard.setStringAsync(data?.data.secret);
  };

  const handleEnable = async () => {
    if (code.length === 0) return;
    try {
      const response = await enable({ code }).unwrap();
      Toast.show({
        type: "success",
        text1: "2FA Enabled",
        text2: "You have successfully enabled 2FA.",
      });
      await dispatch(
        saveTwoFactor({
          enabled: true,
          recoveryCodes: response.data.recoveryCodes || [],
          recoveryCodeCount: response.data.recoveryCodeCount || 0,
        }),
      ).unwrap();
      dispatch(refreshSession());
      router.replace("/settings/security/2fa-codes");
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
        title="Set up 2FA"
        subtitle="Scan the code, then enter your authenticator code."
      />
      <QRCodeStyled
        style={{ alignSelf: "center", marginTop: 36 }}
        data={data?.data.otpauthUri}
        color={Colors.onSecondary}
      />
      <View style={{ flex: 1, gap: 16, paddingTop: 28, paddingBottom: 40 }}>
        <View style={{ gap: 12 }}>
          <AppText>Secret</AppText>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: Colors.background,
              borderRadius: 12,
              paddingHorizontal: 20,
              paddingVertical: 16,
              gap: 4,
            }}
          >
            <AppText style={{ flex: 1 }} numberOfLines={1}>
              {data?.data.secret ?? "Loading..."}
            </AppText>
            <Pressable onPress={copySecret}>
              <Property1CopySvg />
            </Pressable>
          </View>
        </View>
        <AppOtpInput
          numberOfDigits={6}
          label="Authenticator code"
          onFilled={setCode}
        />
      </View>
      <View style={{ paddingBottom: 32 }}>
        <AppButton
          disabled={code.length === 0 || loading}
          loading={loading}
          onPress={handleEnable}
        >
          Enable 2FA
        </AppButton>
      </View>
    </AppScreenView>
  );
}
