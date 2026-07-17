import React, { useCallback, useRef } from "react";
import { StyleSheet, Pressable } from "react-native";
import { PriceAlert } from "@shared/types";
import { Colors } from "@shared/theme/colors";
import { SectionTile } from "./SectionTile";
import FontAwesome6 from "@expo/vector-icons/FontAwesome";
import ReanimatedSwipeable, {
  SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  useAnimatedStyle,
  SharedValue,
} from "react-native-reanimated";
import { AppText } from "@shared/components/app-text";

interface PriceAlertItemProps {
  alert: PriceAlert;
  onDelete: (id: string) => void;
  onToggle: (id: string, currentStatus: boolean) => void;
}

interface DeleteActionProps {
  dragX: SharedValue<number>;
  onDelete: () => void;
}

function DeleteAction({ dragX, onDelete }: DeleteActionProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: dragX.value * 0.5,
      },
    ],
  }));

  return (
    <Pressable style={styles.deleteButton} onPress={onDelete}>
      <Animated.View style={[animatedStyle]}>
        <FontAwesome6 name="trash-o" size={24} color={Colors.onSecondary} />
      </Animated.View>
    </Pressable>
  );
}

export function PriceAlertItem({
  alert,
  onDelete,
  onToggle,
}: PriceAlertItemProps) {
  const swipeableRef = useRef<SwipeableMethods>(null);

  const renderRightActions = useCallback(
    (_progress: SharedValue<number>, dragX: SharedValue<number>) => {
      return (
        <DeleteAction
          dragX={dragX}
          onDelete={() => {
            swipeableRef.current?.close();
            onDelete(alert.id);
          }}
        />
      );
    },
    [alert.id, onDelete],
  );

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      containerStyle={styles.container}
    >
        <SectionTile
          title={`${alert.assetSymbol} ${alert.direction} ${alert.targetPriceUsd}`}
          subtitle={alert.isActive ? "Active" : "Inactive"}
          onPress={() => {}}
          surfix={
            <AppText
              onPress={() => onToggle(alert.id, alert.isActive)}
              color={alert.isActive ? Colors.primary : Colors.error}
              variant="bold"
            >
              {alert.isActive ? "On" : "Off"}
            </AppText>
          }
        />
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  deleteButton: {
    backgroundColor: Colors.error,
    justifyContent: "center",
    alignItems: "flex-end",
    width: 80,
  },
  deleteText: {
    color: Colors.onSecondary,
  },
});
