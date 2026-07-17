import { Colors } from "@shared/theme/colors";
import { Typography } from "@shared/theme/typography";
import { BulkIconHideSvg, BulkIconShowSvg } from "@shared/components/icons";
import {
  TextInput,
  TextInputProps,
  StyleSheet,
  View,
  Pressable,
} from "react-native";
import { AppText } from "./app-text";
import { Control, Controller } from "react-hook-form";
import { ReactNode, useState } from "react";

export type AppTextInputProps = TextInputProps & {
  name: string;
  type?: "text" | "password";
  label?: string;
  action?: string;
  onActionPress?: () => void;
  control: Control;
  surfix?: ReactNode
};

export function AppTextInput({
  style,
  type,
  label,
  action,
  onActionPress,
  control,
  name,
  ...rest
}: AppTextInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => (
        <View>
          {label || action ? (
            <View style={styles.labelContainer}>
              {label && <AppText style={styles.label}>{label}</AppText>}
              <View style={{ flex: 1 }} />
              {action && (
                <AppText style={styles.actionText} onPress={onActionPress}>
                  {action}
                </AppText>
              )}
            </View>
          ) : null}
          <View
            style={[
              styles.container,
              error ? styles.errorContainer : undefined,
            ]}
          >
            <TextInput
              style={[styles.base, style]}
              placeholderTextColor={Colors.disabled}
              secureTextEntry={type === "password" && !showPassword}
              onChangeText={onChange}
              onBlur={onBlur}
              value={value}
              {...rest}
            />
            {type === "password" && (
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? <BulkIconHideSvg /> : <BulkIconShowSvg />}
              </Pressable>
            )}
          </View>
          {error && <AppText style={styles.errorText}>{error.message}</AppText>}
        </View>
      )}
    />
  );
}

export function AppPlainTextInput({
  style,
  type,
  label,
  action,
  surfix,
  onActionPress,
  ...rest
}: Omit<
  AppTextInputProps,
  "value" | "onChangeText" | "onBlur" | "control" | "name"
>) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View>
      {label || action ? (
        <View style={styles.labelContainer}>
          {label && <AppText style={styles.label}>{label}</AppText>}
          <View style={{ flex: 1 }} />
          {action && (
            <AppText style={styles.actionText} onPress={onActionPress}>
              {action}
            </AppText>
          )}
        </View>
      ) : null}

      <View style={[styles.container]}>
        <TextInput
          style={[styles.base, style]}
          placeholderTextColor={Colors.disabled}
          secureTextEntry={type === "password" && !showPassword}
          {...rest}
        />

        {type === "password" ? (
          <Pressable onPress={() => setShowPassword((p) => !p)}>
            {showPassword ? <BulkIconHideSvg /> : <BulkIconShowSvg />}
          </Pressable>
        ) : surfix}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 15,
  },
  base: {
    flex: 1,
    color: Colors.onBackground,
    fontFamily: Typography.regular,
    paddingVertical: 18,
  },
  labelContainer: {
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    color: Colors.onSurface,
  },
  actionText: {
    color: Colors.primary,
  },
  errorText: {
    paddingTop: 4,
    color: Colors.error,
  },
  errorContainer: {
    borderWidth: 1,
    borderColor: Colors.error,
  },
});
