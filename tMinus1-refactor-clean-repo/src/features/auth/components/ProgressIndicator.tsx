import { Colors } from "@shared/theme/colors";
import { Pressable, View } from "react-native";

export const ProgressIndicator = ({active, onSelect}: {onSelect: (index: number) => void, active: number}) => {

  return <View style={{ flexDirection: "row", gap: 8 }}>
    {Array.from({ length: 3 }, (_, i) => (
      <Pressable
        onPress={() => onSelect(i)}
        key={i}
        style={{
          width: 12.24,
          height: 12.24,
          backgroundColor: i === active ? Colors.outlined : Colors.disabled,
          borderRadius: 100,
        }}
      ></Pressable>
    ))}
  </View>
};
