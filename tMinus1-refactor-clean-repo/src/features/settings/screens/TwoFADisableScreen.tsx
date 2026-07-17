import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { Disable2faSchema } from "@shared/types";
import { SectionHeader } from "../components/SectionHeader";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import { AppTextInput } from "@shared/components/app-text-input";
import { AppScreenView } from "@shared/components/app-view";
import { AppText } from "@shared/components/app-text";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDisable2faMutation } from "@features/auth/api/authApi";
import { useAppDispatch } from "@core/store/hooks";
import { clearTwoFactor, refreshSession } from "@core/store/slices/sessionSlice";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { View, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";

export default function TwoFADisable() {
  const [disable, { isLoading }] = useDisable2faMutation();
  const dispatch = useAppDispatch();

  const { control, handleSubmit } = useForm({
    resolver: zodResolver(Disable2faSchema),
    defaultValues: {
      password: "",
      code: "",
    },
  });

  const handleDisable = async (data: any) => {
    try {
      await disable({
        password: data.password,
        code: data.code,
      }).unwrap();

      Toast.show({
        type: "success",
        text1: "2FA Disabled",
        text2: "You have successfully disabled 2FA.",
      });

      await dispatch(clearTwoFactor()).unwrap();
      dispatch(refreshSession());
      router.back();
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
        title="Disable 2FA"
        subtitle="Turn off two-factor authentication for your account."
      />

      <View style={styles.warningCard}>
        <AppText
          variant="bold"
          color={Colors.error}
          style={{ marginBottom: 4 }}
        >
          Warning: Account Security Risk
        </AppText>
        <AppText size={13} style={{ lineHeight: 18 }}>
          Disabling 2FA will make your account less secure. We strongly
          recommend keeping it enabled to protect your assets and personal
          information.
        </AppText>
      </View>

      <View style={{ gap: 20, marginTop: 32 }}>
        <AppTextInput
          name="password"
          control={control as any}
          label="Password"
          placeholder="Enter your account password"
          type="password"
        />
        <AppTextInput
          name="code"
          control={control as any}
          label="Authenticator code / Recovery code"
          placeholder="Enter 6-digit code or recovery code"
        />
      </View>

      <View style={{ marginTop: "auto", paddingBottom: 20 }}>
        <AppButton
          variant="error"
          onPress={handleSubmit(handleDisable)}
          loading={isLoading}
          disabled={isLoading}
        >
          Disable 2FA
        </AppButton>
      </View>
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  warningCard: {
    backgroundColor: Colors.withOp(Colors.error, 0.1),
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    borderWidth: 1,
    borderColor: Colors.withOp(Colors.error, 0.3),
  },
});
