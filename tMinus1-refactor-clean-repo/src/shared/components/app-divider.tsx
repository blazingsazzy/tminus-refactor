import { View } from "react-native";
import { Colors } from "@shared/theme/colors";

export function AppDivider({
  thickness = 0.4,
  direction = "horiontal",
  color = Colors.onSecondary,
}: {
  thickness?: number;
  direction?: "horiontal" | "vertical";
  color?: string;
}) {
  return (
    <View
      style={{
        flex: direction === 'horiontal' ? 1 : 0,
        height: direction === 'horiontal' ?  0 : 'auto',
        width: direction === 'vertical' ?  0 : 'auto',
        borderWidth: thickness,
        borderColor: color,
      }}
    />
  );
}
