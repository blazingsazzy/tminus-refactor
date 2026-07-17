import { Colors } from "@shared/theme/colors";
import React, { FC } from "react";
import { Pressable, TouchableOpacityProps, StyleSheet } from "react-native";
import { AppText } from "./app-text";
import { SvgProps } from "react-native-svg";
import { AppCircularLoader } from "./app-loader";

export type AppButtonProps = TouchableOpacityProps & {
  variant?: "default" | "secondary" | "outline" | "plain" | "error";
  icon?: FC<SvgProps>;
  loading?: boolean;
};

export function AppButton({
  style,
  children,
  variant,
  icon,
  loading,
  disabled,
  ...rest
}: AppButtonProps) {
  const variantStyle = styles[variant ?? "default"];
  const Icon = icon;

  return (
    <Pressable
      style={[styles.base, variantStyle, disabled && styles.disabled, style]}
      disabled={disabled}
      {...rest}
    >
      {Icon && <Icon color={variantStyle.color} />}
      <AppText size={18} color={variantStyle.color}>
        {children}
      </AppText>
      {loading && (
        <AppCircularLoader style={styles.loader} color={variantStyle.color} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    paddingVertical: 16,
    flex: 1,
    flexDirection: "row",
    gap: 10,
    height: 54,
  },
  loader: {
    flex: 0,
    width: 20,
    height: 20,
  },
  default: {
    backgroundColor: Colors.primary,
    color: Colors.onPrimary,
  },
  secondary: {
    backgroundColor: Colors.secondary,
    color: Colors.onSecondary,
  },
  error: {
    backgroundColor: Colors.error,
    color: Colors.onSecondary,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: Colors.primary,
    color: Colors.primary,
  },
  plain: {
    backgroundColor: Colors.onSecondary,
    color: Colors.surface,
  },
  disabled: {
    opacity: 0.5,
  },
});
