import { LoadersCircularSvg } from "@shared/components/icons";
import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

type AppCircularLoaderProps = {
  style?: any;
  color?: string;
};

export function AppCircularLoader({ style, color }: AppCircularLoaderProps) {
  const rotation = useRef(new Animated.Value(0)).current;

  function animate() {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  }

  useEffect(() => {
    animate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <LoadersCircularSvg style={[style]} color={color} />
    </Animated.View>
  );
}
