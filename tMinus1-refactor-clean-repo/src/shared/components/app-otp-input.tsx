import { OtpInput, OtpInputProps } from "react-native-otp-entry";
import { StyleSheet, View } from "react-native";
import { Colors } from "@shared/theme/colors";
import { Typography } from "@shared/theme/typography";
import { AppText } from "./app-text";

type AppOtpInputProps = OtpInputProps & {
  isError?: boolean;
  label?: string;
};

export default function AppOtpInput({
  numberOfDigits,
  isError,
  label,
  ...props
}: AppOtpInputProps) {
  return (
    <View>
      {label && (
        <View style={styles.labelContainer}>
          <AppText>{label}</AppText>
        </View>
      )}
      <OtpInput
        theme={{
          containerStyle: styles.container,
          pinCodeContainerStyle: {
            ...styles.pinCodeContainer,
            ...(isError ? styles.pinCodeContainerError : {}),
          },
          pinCodeTextStyle: styles.pinCodeText,
          focusStickStyle: {
            ...styles.focusStick,
            ...(isError ? styles.focusStickError : {}),
          },
        }}
        numberOfDigits={numberOfDigits ?? 6}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  labelContainer: {
    paddingBottom: 12,
    flexDirection: "row",
  },
  focusStick: {
    backgroundColor: Colors.primary,
    height: 20,
  },
  focusStickError: {
    backgroundColor: Colors.error,
  },
  pinCodeText: {
    color: Colors.onSecondary,
    fontSize: 32,
    fontFamily: Typography.bold,
  },
  pinCodeContainer: {
    backgroundColor: Colors.background,
    height: 50,
    width: 50,
    borderRadius: 12,
    borderWidth: 0,
  },
  pinCodeContainerError: {
    borderWidth: 1,
    borderColor: Colors.error,
  },
});
