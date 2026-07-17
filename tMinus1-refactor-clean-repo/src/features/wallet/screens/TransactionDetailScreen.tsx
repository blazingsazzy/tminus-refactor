import { Colors } from "@shared/theme/colors";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { useGetTransactionDetailQuery } from "@features/wallet/api/walletApi";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { View, StyleSheet, ActivityIndicator, Pressable } from "react-native";
import { AntDesign } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";
import { Property1CopySvg } from "@shared/components/icons";

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, isLoading } = useGetTransactionDetailQuery(id || "", {
    skip: !id,
  });

  const transaction = data?.data;

  const handleCopy = (text: string, label: string) => {
    Clipboard.setStringAsync(text);
    Toast.show({
      type: "success",
      text1: "Copied",
      text2: `${label} has been copied to clipboard.`,
    });
  };

  const mapTypeColor = (type?: string) => {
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
  };

  const mapTypeIcon = (type?: string): any => {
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
  };

  const mapStatusColor = (status?: string) => {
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
  };

  const mapStatusText = (status?: string) => {
    if (!status) return "";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <AppScreenView
      header={<AppHeader onlyShowBackButton />}
      hasSafeArea={false}
      hasScroll
      padding={{ horizontal: 20 }}
    >
      <View style={styles.container}>
        {isLoading || !transaction ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <View style={styles.headerSection}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: mapTypeColor(transaction.type) },
                ]}
              >
                <AntDesign
                  name={mapTypeIcon(transaction.type)}
                  size={24}
                  color={Colors.onPrimary}
                />
              </View>
              <AppText size={28} variant="bold" color={Colors.onSecondary} style={{ marginTop: 16 }}>
                ${transaction.toAmount.toFixed(2)}
              </AppText>
              <AppText color={Colors.outlined} style={{ marginTop: 4 }}>
                {transaction.note || `${transaction.type.toUpperCase()} transaction`}
              </AppText>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: Colors.withOp(mapStatusColor(transaction.status), 0.15) },
                ]}
              >
                <AppText
                  size={12}
                  variant="bold"
                  color={mapStatusColor(transaction.status)}
                >
                  {mapStatusText(transaction.status)}
                </AppText>
              </View>
            </View>

            <View style={styles.detailCard}>

              <View style={styles.row}>
                <AppText color={Colors.text}>Reference</AppText>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <AppText variant="bold" color={Colors.onSecondary} numberOfLines={1} style={{ maxWidth: 150 }}>
                    {transaction.reference}
                  </AppText>
                  <Pressable onPress={() => handleCopy(transaction.reference, "Reference")}>
                    <Property1CopySvg />
                  </Pressable>
                </View>
              </View>
              <View style={styles.row}>
                <AppText color={Colors.text}>Type</AppText>
                <AppText variant="bold" color={Colors.onSecondary}>
                  {transaction.type.toUpperCase()}
                </AppText>
              </View>
              <View style={styles.row}>
                <AppText color={Colors.text}>Asset</AppText>
                <AppText variant="bold" color={Colors.onSecondary}>
                  {transaction.toAsset}
                </AppText>
              </View>
              <View style={styles.row}>
                <AppText color={Colors.text}>Amount Paid</AppText>
                <AppText variant="bold" color={Colors.onSecondary}>
                  {transaction.fromAmount} {transaction.fromAsset}
                </AppText>
              </View>
              {transaction.type !== 'transfer' && <View style={styles.row}>
                <AppText color={Colors.text}>Amount Received</AppText>
                <AppText variant="bold" color={Colors.onSecondary}>
                  {transaction.toAmount} {transaction.toAsset}
                </AppText>
              </View>}
              <View style={styles.row}>
                <AppText color={Colors.text}>Fee</AppText>
                <AppText variant="bold" color={Colors.onSecondary}>
                  ${transaction.feeAmount}
                </AppText>
              </View>
              <View style={styles.row}>
                <AppText color={Colors.text}>Rate</AppText>
                <AppText variant="bold" color={Colors.onSecondary}>
                  1 {transaction.fromAsset} = {transaction.rate} {transaction.toAsset}
                </AppText>
              </View>
              <View style={styles.row}>
                <AppText color={Colors.text}>Date</AppText>
                <AppText variant="bold" color={Colors.onSecondary}>
                  {formatDate(transaction.createdAt)}
                </AppText>
              </View>
            </View>
          </View>
        )}
      </View>
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 300,
  },
  headerSection: {
    alignItems: "center",
    paddingVertical: 24,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 12,
  },
  detailCard: {
    backgroundColor: Colors.background,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.hairlineBorder,
    gap: 16,
    marginTop: 16,
    marginBottom: 40,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
