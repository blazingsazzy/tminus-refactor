import { Colors } from "@shared/theme/colors";
import { Typography } from "@shared/theme/typography";
import { StyleSheet, Text, TextProps } from "react-native";

type AppTextVariant = "regular" | "bold" | "light" | "medium";

export type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  size?: number;
  color?: string;
};

export function AppText({
  children,
  style,
  variant,
  size,
  color,
  ...rest
}: AppTextProps) {
  const selectedStyle = variant ? styles[variant] : styles.regular;

  return (
    <Text
      {...rest}
      style={[
        styles.base,
        selectedStyle,
        { fontSize: size, color: color ?? styles.base.color },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: Colors.onSurface,
  },
  regular: {
    fontFamily: Typography.regular,
  },
  bold: {
    fontFamily: Typography.bold,
  },
  light: {
    fontFamily: Typography.light,
  },
  medium: {
    fontFamily: Typography.medium,
  },
});
