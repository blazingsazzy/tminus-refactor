import { Colors } from "@shared/theme/colors";
import { FingerprintProperty1OnSvg } from "@shared/components/icons";
import { AppButton } from "@shared/components/app-button";
import { AppText } from "@shared/components/app-text";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SocialAuthButton } from "./SocialAuthButton";
import { AppDivider } from "@shared/components/app-divider";
import { AppTextInput } from "@shared/components/app-text-input";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  SignInFormData,
  SignInSchema,
  SignUpFormData,
  SignUpSchema,
} from "@shared/types";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { formatErrorMessage } from "@shared/utils/helpers";
import { setIntitialFormData } from "@features/auth/api/registrationSlice";
import { useAppDispatch } from "@core/store/hooks";
import { setCredentials } from "@core/store/slices/sessionSlice";
import { useLoginMutation } from "@features/auth/api/authApi";
import { AppStore, AppStoreKeys } from "@services/storage/storage";
import * as LocalAuthentication from "expo-local-authentication";

type SignInMethod = "email" | "mobile";

export function SignUpView() {
  const dispatch = useAppDispatch();
  const { control, handleSubmit } = useForm<SignUpFormData>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
    },
  });

  const onSubmit = (data: any) => {
    console.log(data);
    dispatch(setIntitialFormData(data));
    router.push("/(auth)/(registration)/mobile");
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <AppText
          size={32}
          variant="bold"
          color={Colors.onSecondary}
          style={{ marginBottom: 28 }}
        >
          Sign up
        </AppText>
        <View style={styles.formContainer}>
          <AppTextInput
            name="fullName"
            // @ts-ignore
            control={control}
            placeholder={`Enter your full name`}
            label="Full Name"
          />
          <AppTextInput
            name="email"
            // @ts-ignore
            control={control}
            placeholder={`Enter your email`}
            label="Email"
          />
          <AppTextInput
            // @ts-ignore
            control={control}
            name="password"
            placeholder="Enter your password"
            type="password"
            label="Password"
          />
        </View>
        <AppButton onPress={handleSubmit(onSubmit)} style={{ marginTop: 40 }}>
          Sign up
        </AppButton>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginTop: 20,
          }}
        >
          <AppDivider />
          <AppText
            style={{ flex: 1, textAlign: "center" }}
            size={14}
            color={Colors.outlined}
          >
            Or sign up with
          </AppText>
          <AppDivider />
        </View>
        <View style={styles.socialContainer}>
          <SocialAuthButton type="Facebook" />
          <SocialAuthButton type="Google" />
        </View>
      </View>
    </ScrollView>
  );
}

export function SignInView() {
  const { control, handleSubmit } = useForm<SignInFormData>({
    resolver: zodResolver(SignInSchema),
    defaultValues: {
      emailOrMobile: "",
      password: "",
    },
  });
  const dispatch = useAppDispatch();
  const [signInMethod, setSignInMethod] = useState<SignInMethod>("email");
  const [login, { isLoading }] = useLoginMutation();

  const handleBiometricLogin = async () => {
    try {
      const identifier = await AppStore.getItem(
        AppStoreKeys.BIOMETRIC_IDENTIFIER,
      );
      const password = await AppStore.getItem(AppStoreKeys.BIOMETRIC_PASSWORD);

      if (identifier && password) {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();

        if (hasHardware && isEnrolled) {
          const result = await LocalAuthentication.authenticateAsync({
            promptMessage: "Sign in with Biometrics",
          });

          if (result.success) {
            onSubmit({ emailOrMobile: identifier, password });
          }
        }
      }
    } catch (e) {
      console.error("Biometric login failed", e);
    }
  };

  const onSubmit = async ({ emailOrMobile, password }: SignInFormData) => {
    try {
      const { data } = await login({
        identifier: emailOrMobile,
        password,
        loginType: signInMethod,
      }).unwrap();

      if (data.requiresTwoFactor) {
        // @ts-ignore
        router.replace(`/(auth)/2fa-verify?challengeId=${data.challengeId}`);
        return;
      }

      //@ts-ignore
      const { token, user, refreshToken } = data;

      // Store credentials for biometrics if enabled
      if (user.settings.biometricEnabled) {
        await AppStore.setItem(
          AppStoreKeys.BIOMETRIC_IDENTIFIER,
          emailOrMobile,
        );
        await AppStore.setItem(AppStoreKeys.BIOMETRIC_PASSWORD, password);
      } else {
        await AppStore.removeItems([
          AppStoreKeys.BIOMETRIC_IDENTIFIER,
          AppStoreKeys.BIOMETRIC_PASSWORD,
        ]);
      }

      await dispatch(setCredentials({ user, token, refreshToken })).unwrap();
      router.replace("/home");
    } catch (e) {
      const error = formatErrorMessage(e);
      console.log(error);
      Toast.show({
        type: "error",
        text1: error.error,
        text2: error.message,
      });
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <AppText
          size={32}
          variant="bold"
          color={Colors.onSecondary}
          style={{ marginBottom: 28 }}
        >
          Sign in
        </AppText>
        <View style={styles.formContainer}>
          <AppTextInput
            name="emailOrMobile"
            // @ts-ignore
            control={control}
            placeholder={`Enter your ${signInMethod}`}
            label={signInMethod === "email" ? "Email" : "Mobile"}
            action={`Sign in with ${signInMethod === "email" ? "mobile" : "email"}`}
            onActionPress={() =>
              setSignInMethod((prev) => (prev === "email" ? "mobile" : "email"))
            }
          />
          <AppTextInput
            // @ts-ignore
            control={control}
            name="password"
            placeholder="Enter your password"
            type="password"
            label="Password"
          />
        </View>
        <AppText size={14} color={Colors.primary}>
          Forgot password?
        </AppText>
        <AppButton
          loading={isLoading}
          onPress={handleSubmit(onSubmit)}
          style={{ marginTop: 40 }}
        >
          Sign in
        </AppButton>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginTop: 20,
          }}
        >
          <AppDivider />
          <AppText
            style={{ flex: 1, textAlign: "center" }}
            size={14}
            color={Colors.outlined}
          >
            Or login with
          </AppText>
          <AppDivider />
        </View>
        <View style={styles.socialContainer}>
          <SocialAuthButton type="Facebook" />
          <SocialAuthButton type="Google" />
        </View>
        <Pressable
          onPress={handleBiometricLogin}
          style={{
            alignItems: "center",
            justifyContent: "center",
            paddingTop: 55,
            gap: 20,
          }}
        >
          <FingerprintProperty1OnSvg />
          <AppText size={14} color={Colors.outlined}>
            Use fingerprint instead?
          </AppText>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 36,
    flex: 1,
  },
  formContainer: {
    gap: 20,
    marginBottom: 8,
  },
  socialContainer: {
    flexDirection: "row",
    marginTop: 20,
    gap: 20,
  },
});
