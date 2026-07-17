import { Colors } from "@shared/theme/colors";
import { AppText } from "@shared/components/app-text";
import { View } from "react-native";

export function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={{ gap: 8 }}>
      <AppText size={24} variant="bold" color={Colors.onSecondary}>
        {title}
      </AppText>
      <AppText variant="regular">{subtitle}</AppText>
    </View>
  );
}
