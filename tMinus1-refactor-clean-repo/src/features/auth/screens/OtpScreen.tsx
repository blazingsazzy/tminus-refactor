import { Colors } from "@shared/theme/colors";
import { AppButton } from "@shared/components/app-button";
import AppOtpInput from "@shared/components/app-otp-input";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { View } from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import {
  useRegisterMutation,
  useVerifyOtpMutation,
} from "@features/auth/api/authApi";
import Toast from "react-native-toast-message";
import { formatErrorMessage } from "@shared/utils/helpers";
import { useAppDispatch, useAppSelector } from "@core/store/hooks";
import { Controller, useForm } from "react-hook-form";
import { OtpSchema } from "@shared/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { setCredentials } from "@core/store/slices/sessionSlice";

const OTP_TIMER = 30;

export default function OtpScreen() {
  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm({
    resolver: zodResolver(OtpSchema),
    defaultValues: {
      code: "",
    },
  });

  const [isLoading, setIsLoading] = useState(false);
  const [canResend, setCanResend] = useState(true);
  const [timer, setTimer] = useState<number>(OTP_TIMER);
  const [verifyOtp] = useVerifyOtpMutation();
  const [register] = useRegisterMutation();
  const dispatch = useAppDispatch();
  const email = useAppSelector((state) => state.registration.email);
  const phone = useAppSelector((state) => state.registration.mobile);
  const fullName = useAppSelector((state) => state.registration.fullName);
  const password = useAppSelector((state) => state.registration.password);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prevTimer) => {
        if (prevTimer === 0) {
          setCanResend(true);
          return prevTimer;
        }
        return prevTimer - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const onResend = () => {
    if (!canResend) return;
    setCanResend(false);
    setTimer(OTP_TIMER);
  };

  const onContinue = async () => {
    if (email.length === 0) {
      Toast.show({
        type: "error",
        text1: "Verification Failed",
        text2: "Email is missing. Please go back and enter your email.",
      });
      return;
    }
    setIsLoading(true);
    try {
      const code = getValues("code");
      await verifyOtp({ email, code }).unwrap();
      const {
        data: { token, user, refreshToken },
      } = (await register({
        email,
        phone,
        fullName,
        password,
      }).unwrap()) as any;

      dispatch(setCredentials({ user, token, refreshToken }));

      router.push("/account-created");
    } catch (e) {
      const error = formatErrorMessage(e);

      Toast.show({
        type: "error",
        text1: error.error ?? "Verification Failed",
        text2: error.message ?? "Please check the code and try again.",
      });
      return;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppScreenView hasSafeArea padding={{ horizontal: 20 }}>
      <AppText
        variant="bold"
        size={32}
        style={{ marginBottom: 20 }}
        color={Colors.onSecondary}
      >
        Enter your code
      </AppText>
      <View style={{ marginBottom: 40, marginRight: 10, gap: 4 }}>
        <AppText variant="regular" size={14}>
          Please type the code we sent to.
        </AppText>
        <AppText variant="regular" size={14} color={Colors.primary}>
          {phone}
        </AppText>
      </View>
      <Controller
        name="code"
        control={control}
        render={({ field: { onChange }, fieldState: { error } }) => {
          return <AppOtpInput onTextChange={onChange} isError={!!error} />;
        }}
      />
      <View style={{ marginTop: 20, marginBottom: 55, gap: 4 }}>
        <AppText variant="regular" size={14} style={{ textAlign: "center" }}>
          Resend code ({timer})
        </AppText>
        <AppText
          variant="regular"
          size={14}
          color={canResend ? Colors.primary : Colors.disabled}
          onPress={onResend}
          style={{ textAlign: "center" }}
        >
          Resend Link
        </AppText>
      </View>
      <AppButton
        disabled={!!errors.code}
        loading={isLoading}
        onPress={handleSubmit(onContinue)}
      >
        Continue
      </AppButton>
    </AppScreenView>
  );
}
