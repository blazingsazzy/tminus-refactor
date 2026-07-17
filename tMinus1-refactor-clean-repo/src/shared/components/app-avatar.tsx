import { Colors } from "@shared/theme/colors";
import { Image } from "expo-image";
import { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

export type AppAvatarProps = {
  radius?: number;
  src?: string | null;
  child?: ReactNode;
  position?: {
    top?: number;
    right?: number;
    left?: number;
    bottom?: number;
  };
  borderWidth?: number;
  onClick?: () => void;
};

export default function AppAvatar({
  radius,
  src,
  child,
  position,
  onClick,
  borderWidth = 2,
}: AppAvatarProps) {
  const size = radius ? radius * 2 : undefined;

  return (
    <Pressable
      onPress={onClick}
      style={[
        {
          width: size,
          height: size,
        },
        styles.container,
        borderWidth ? { borderWidth } : undefined,
      ]}
    >
      {src ? (
        <Image
          source={{ uri: src }}
          style={[
            {
              width: 36,
              height: 36,
              borderRadius: 100,
            },
            styles.avatar,
          ]}
        />
      ) : (
        <Image
          source={require("@assets/images/avatar.jpg")}
          style={[
            {
              width: 36,
              height: 36,
              borderRadius: 100,
            },
            styles.avatar,
          ]}
        />
      )}
      <View style={[styles.child, { ...position }]}>{child}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: {
    objectFit: "cover",
    width: "100%",
    height: "100%",
  },
  container: {
    borderRadius: 100,
    position: "relative",
    borderColor: Colors.onSecondary,
  },
  child: {
    position: "absolute",
  },
});
