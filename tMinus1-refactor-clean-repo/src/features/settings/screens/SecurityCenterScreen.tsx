import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { SectionHeader } from "../components/SectionHeader";
import { SectionTile } from "../components/SectionTile";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { useGetDeviceQuery, useUpdateSettingsMutation } from "@features/settings/api/userApi";
import { useAppDispatch, useAppSelector } from "@core/store/hooks";
import { setUser } from "@core/store/slices/sessionSlice";
import * as LocalAuthentication from "expo-local-authentication";
import { router } from "expo-router";
import { Alert, View } from "react-native";
import Toast from "react-native-toast-message";

export default function Security() {
  const session = useAppSelector((state) => state.session);
  const [updateSettings] = useUpdateSettingsMutation();
  const dispatch = useAppDispatch();
  const { data } = useGetDeviceQuery();

  const user = session.user;
  const twoFactor = session.twoFactor;
  const deviceCount = (data?.data ?? []).length;

  const handleBiometricToggle = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        Alert.alert(
          "Not Supported",
          "Biometric authentication is not supported or no biometrics are enrolled on this device.",
        );
        return;
      }

      const newValue = !user?.settings?.biometricEnabled;

      if (newValue) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: "Authenticate to enable Biometric Login",
          fallbackLabel: "Use Passcode",
        });

        if (!result.success) return;
      }

      await updateSettings({
        biometricEnabled: newValue,
      }).unwrap();

      if (user) {
        dispatch(
          setUser({
            ...user,
            settings: {
              ...user.settings,
              biometricEnabled: newValue,
            },
          }),
        );
      }

      Toast.show({
        type: "success",
        text1: "Settings Updated",
        text2: `Biometric login ${newValue ? "enabled" : "disabled"}.`,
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
        title="Security"
        subtitle="Protect account access and sensitive actions."
      />
      <View style={{ gap: 8, paddingTop: 20 }}>
        <SectionTile
          title="Transaction Pin"
          onPress={() => {
            router.push("/settings/security/pin");
          }}
          subtitle="Required for trades and withdrawals"
          surfix={<AppText color={Colors.success}>Set</AppText>}
        />
        <SectionTile
          title="Autenticator App"
          onPress={() => {
            if (twoFactor?.enabled) {
              router.push("/settings/security/2fa-disable");
            } else {
              router.push("/settings/security/2fa-enable");
            }
          }}
          subtitle={
            twoFactor?.enabled
              ? "Change or disable your authenticator"
              : "Enable for login protection"
          }
          surfix={
            <AppText color={twoFactor?.enabled ? Colors.success : Colors.error}>
              {twoFactor?.enabled ? "On" : "Off"}
            </AppText>
          }
        />
        {/*<SectionTile
          title="Recovery codes"
          onPress={() => {
            if (twoFactor?.recoveryCodeCount > 0) {
              router.push("/settings/security/2fa-codes");
            }
          }}
          subtitle={
            twoFactor?.recoveryCodeCount > 0
              ? `${twoFactor?.recoveryCodeCount} backup codes remaining`
              : "No recovery codes set"
          }
          surfix={
            <AppText color={Colors.success}>
              {twoFactor?.recoveryCodeCount}
            </AppText>
          }
        />*/}
        <SectionTile
          title="Registered devices"
          onPress={() => router.push('/settings/push-devices')}
          subtitle={`Push ${user?.settings?.pushNotifications ? "enabled" : "disabled"} · ${deviceCount} Devices Registered`}
        />
        <SectionTile
          title="Biometric login"
          onPress={handleBiometricToggle}
          subtitle={`Face ID ${user?.settings?.biometricEnabled ? "enabled" : "disabled"}`}
          surfix={
            <AppText
              color={
                user?.settings?.biometricEnabled ? Colors.success : Colors.error
              }
            >
              {user?.settings?.biometricEnabled ? "On" : "Off"}
            </AppText>
          }
        />
      </View>
    </AppScreenView>
  );
}
