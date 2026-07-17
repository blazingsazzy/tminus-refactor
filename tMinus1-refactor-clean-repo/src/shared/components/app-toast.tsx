import { Colors } from "@shared/theme/colors";
import { Typography } from "@shared/theme/typography";
import { StyleSheet } from "react-native";
import Toast, {
  BaseToast,
  BaseToastProps,
  ErrorToast,
  ToastProps,
} from "react-native-toast-message";

const styles = StyleSheet.create({
  baseContainerStyle: {
    borderLeftWidth: 0,
    borderRadius: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
  },
  baseText1Style: {
    fontFamily: Typography.bold,
    color: Colors.onSecondary,
  },
  baseText2Style: {
    fontFamily: Typography.regular,
    color: Colors.onSecondary,
  },
});

const toastConfig = {
  default: (props: BaseToastProps) => (
    <BaseToast
      {...props}
      text1Style={[styles.baseText1Style]}
      text2Style={[styles.baseText2Style]}
    />
  ),
  success: (props: BaseToastProps) => (
    <BaseToast
      {...props}
      style={[
        styles.baseContainerStyle,
        {
          borderLeftColor: Colors.success,
          borderLeftWidth: 4,
        },
      ]}
      text1Style={[styles.baseText1Style]}
      text2Style={[styles.baseText2Style]}
    />
  ),
  error: (props: BaseToastProps) => (
    <ErrorToast
      {...props}
      style={[
        styles.baseContainerStyle,
        {
          borderLeftColor: Colors.error,
          borderLeftWidth: 4,
        },
      ]}
      text1Style={[styles.baseText1Style]}
      text2Style={[styles.baseText2Style]}
    />
  ),
};

export type AppToastProps = Omit<ToastProps, "config"> & {};

export function AppToast(props: AppToastProps) {
  return <Toast {...props} config={toastConfig} />;
}
