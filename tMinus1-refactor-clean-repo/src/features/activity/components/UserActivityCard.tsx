import { Colors } from "@shared/theme/colors";
import { globalStyles } from "@shared/theme/style";
import {
  TransactionData,
  TransactionStatus,
  TransactionType,
} from "@shared/types";
import { AppText } from "@shared/components/app-text";
import { AntDesign } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { router } from "expo-router";

export type UserActivityCardProps = {
  activity: TransactionData;
};

export function UserActivityCard({ activity }: UserActivityCardProps) {
  const icon = mapTypeIcon(activity.type);
  return (
    <Pressable
      style={[globalStyles.row, { gap: 16 }]}
      onPress={() => router.push(`/transaction-detail?id=${activity.id}` as any)}
    >
      <View
        style={[
          globalStyles.circle,
          {
            backgroundColor: mapTypeColor(activity.type),
            width: 40,
            height: 40,
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        {/* @ts-ignore */}
        <AntDesign name={icon} size={20} color={Colors.onPrimary} />
      </View>
      <View style={[{ flex: 1, gap: 4 }]}>
        <AppText color={Colors.onSecondary} variant="bold" numberOfLines={1}>
          {activity.note}
        </AppText>
        <AppText color={mapStatusColor(activity.status)}>
          {mapStatusText(activity.status)}
        </AppText>
      </View>
      <View style={[{ gap: 4, alignItems: "flex-end" }]}>
        <AppText color={Colors.onSecondary} variant="bold" size={16}>
          ${activity.toAmount}
        </AppText>
        <AppText>{formatDate(new Date(activity.createdAt))}</AppText>
      </View>
    </Pressable>
  );
}

function mapStatusText(status: TransactionStatus): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "completed":
      return "Completed";
    case "failed":
      return "Failed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

function mapStatusColor(status: TransactionStatus): string {
  switch (status) {
    case "pending":
      return Colors.primary;
    case "completed":
      return Colors.primary;
    case "failed":
      return Colors.error;
    case "cancelled":
      return Colors.disabled;
    default:
      return Colors.success;
  }
}

function mapTypeColor(type: TransactionType): string {
  switch (type) {
    case "deposit":
      return Colors.primary;
    case "withdrawal":
      return Colors.error;
    case "swap":
      return Colors.primary;
    case "buy":
      return Colors.success;
    case "sell":
      return Colors.error;
    default:
      return Colors.success;
  }
}

function mapTypeIcon(type: TransactionType): string {
  switch (type) {
    case "deposit":
      return "arrow-down";
    case "withdrawal":
      return "arrow-up";
    case "swap":
      return "swap";
    case "buy":
      return "arrow-down";
    case "sell":
      return "arrow-up";
    default:
      return "arrow-down";
  }
}

function formatDate(date: Date): string {
  return date.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
