import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "@shared/theme/colors";

interface AppShimmerProps {
  width?: ViewStyle["width"];
  height?: ViewStyle["height"];
  borderRadius?: number;
  style?: ViewStyle;
}

export function AppShimmer({
  width = "100%",
  height = 20,
  borderRadius = 8,
  style,
}: AppShimmerProps) {
  const [layoutWidth, setLayoutWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (layoutWidth === 0) return;

    translateX.setValue(-layoutWidth);

    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: layoutWidth,
        duration: 1500,
        useNativeDriver: true,
      })
    );
    animation.start();

    return () => animation.stop();
  }, [layoutWidth, translateX]);

  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: Colors.secondary,
          overflow: "hidden",
        },
        style,
      ]}
      onLayout={(e) => setLayoutWidth(e.nativeEvent.layout.width)}
    >
      {layoutWidth > 0 && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [{ translateX }],
            },
          ]}
        >
          <LinearGradient
            colors={[
              Colors.secondary,
              Colors.withOp("#FFFFFF", 0.04),
              Colors.secondary,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
}

export function ActivityItemSkeleton() {
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <AppShimmer width={40} height={40} borderRadius={20} />
        <View style={{ gap: 6, flex: 1 }}>
          <AppShimmer width="60%" height={16} />
          <AppShimmer width="40%" height={12} />
        </View>
        <View style={{ alignItems: "flex-end", gap: 6 }}>
          <AppShimmer width={60} height={16} />
          <AppShimmer width={40} height={12} />
        </View>
      </View>
    </View>
  );
}

export function ActivityListSkeleton() {
  return (
    <View style={{ gap: 12 }}>
      <ActivityItemSkeleton />
      <ActivityItemSkeleton />
      <ActivityItemSkeleton />
      <ActivityItemSkeleton />
      <ActivityItemSkeleton />
      <ActivityItemSkeleton />
    </View>
  );
}

export function AssetCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <AppShimmer width={32} height={32} borderRadius={16} />
        <View style={{ gap: 6, flex: 1 }}>
          <AppShimmer width="40%" height={16} />
          <AppShimmer width="20%" height={12} />
        </View>
        <View style={{ alignItems: "flex-end", gap: 6 }}>
          <AppShimmer width={80} height={16} />
          <AppShimmer width={50} height={12} />
        </View>
      </View>
    </View>
  );
}

export function AssetListSkeleton() {
  return (
    <View style={{ gap: 12 }}>
      <AssetCardSkeleton />
      <AssetCardSkeleton />
      <AssetCardSkeleton />
      <AssetCardSkeleton />
      <AssetCardSkeleton />
      <AssetCardSkeleton />
    </View>
  );
}

export function WalletSkeleton() {
  return (
    <View style={{ gap: 24 }}>
      <View style={{ gap: 12 }}>
        <AppShimmer width={100} height={14} />
        <AppShimmer width={200} height={36} />
        <AppShimmer width={120} height={16} />
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <AppShimmer style={{ flex: 1 }} height={44} borderRadius={12} />
        <AppShimmer style={{ flex: 1 }} height={44} borderRadius={12} />
        <AppShimmer style={{ flex: 1 }} height={44} borderRadius={12} />
      </View>
      <AppShimmer width="100%" height={80} borderRadius={16} />
      <View style={{ gap: 16 }}>
        <AssetCardSkeleton />
        <AssetCardSkeleton />
        <AssetCardSkeleton />
      </View>
    </View>
  );
}

export function OrderBookItemSkeleton() {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 }}>
      <AppShimmer width="45%" height={12} />
      <AppShimmer width="35%" height={12} />
    </View>
  );
}

export function TradesSkeleton() {
  return (
    <View style={{ gap: 20 }}>
      {/* Price Header */}
      <View style={{ gap: 8, paddingHorizontal: 20, paddingTop: 20 }}>
        <AppShimmer width={140} height={32} />
        <AppShimmer width={80} height={16} />
      </View>

      {/* Chart */}
      <View style={{ paddingHorizontal: 16 }}>
        <AppShimmer width="100%" height={280} borderRadius={16} />
      </View>

      {/* Intervals */}
      <View style={{ flexDirection: "row", paddingHorizontal: 20, gap: 8 }}>
        <AppShimmer style={{ flex: 1 }} height={36} borderRadius={8} />
        <AppShimmer style={{ flex: 1 }} height={36} borderRadius={8} />
        <AppShimmer style={{ flex: 1 }} height={36} borderRadius={8} />
        <AppShimmer style={{ flex: 1 }} height={36} borderRadius={8} />
        <AppShimmer style={{ flex: 1 }} height={36} borderRadius={8} />
      </View>

      {/* Trading Actions */}
      <View style={{ flexDirection: "row", paddingHorizontal: 20, gap: 12 }}>
        <AppShimmer style={{ flex: 1 }} height={44} borderRadius={12} />
        <AppShimmer style={{ flex: 1 }} height={44} borderRadius={12} />
        <AppShimmer style={{ flex: 1 }} height={44} borderRadius={12} />
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: "row", paddingHorizontal: 20, gap: 16 }}>
        <AppShimmer style={{ flex: 1 }} height={40} borderRadius={20} />
        <AppShimmer style={{ flex: 1 }} height={40} borderRadius={20} />
      </View>

      {/* Order Book Side-by-side */}
      <View style={{ flexDirection: "row", paddingHorizontal: 20, gap: 16 }}>
        <View style={{ flex: 1, gap: 8 }}>
          <OrderBookItemSkeleton />
          <OrderBookItemSkeleton />
          <OrderBookItemSkeleton />
          <OrderBookItemSkeleton />
          <OrderBookItemSkeleton />
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          <OrderBookItemSkeleton />
          <OrderBookItemSkeleton />
          <OrderBookItemSkeleton />
          <OrderBookItemSkeleton />
          <OrderBookItemSkeleton />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: Colors.hairlineBorder,
  },
});
