import { Colors } from "@shared/theme/colors";
import BalanceAssetCard from "../components/BalanceAssetCard";
import {
  BulkIconHideSvg,
  BulkIconShowSvg,
  EssentialsArrowSvg,
} from "@shared/components/icons";
import { AppButton } from "@shared/components/app-button";
import { AppSeparatedView } from "@shared/components/app-separated-view";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { useGetWalletQuery } from "@features/wallet/api/walletApi";
import { useAppSelector } from "@core/store/hooks";
import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { AppRefreshControl } from "@shared/components/app-refresh-control";
import { WalletSkeleton } from "@shared/components/app-shimmer";

import { formatCurrency } from "@shared/utils/utils";

export default function Wallet() {
  const { data, isLoading, refetch, isFetching } = useGetWalletQuery();
  const [isVisible, setIsVisible] = useState(true);
  const user = useAppSelector((state) => state.session.user);

  const walletData = data?.data;

  const displayedCurrency = walletData?.portfolioCurrency ?? user?.settings?.fiatCurrency ?? "USD";
  const displayedValue = walletData?.portfolioValue ?? walletData?.portfolioValueUsd ?? 0;

  const assetBalance = !isLoading
    ? formatCurrency(displayedValue, displayedCurrency)
    : "-";

  const usdBalance = !isLoading
    ? formatCurrency(walletData?.portfolioValueUsd ?? 0, "USD")
    : "-";

  const assetBal = isVisible ? assetBalance : "******";
  const dollarBal = isVisible ? usdBalance : "******";

  return (
    <AppScreenView
      hasSafeArea={false}
      hasScroll
      padding={{ horizontal: 20 }}
      refreshControl={
        <AppRefreshControl refreshing={isFetching} onRefresh={refetch} />
      }
    >
      {isLoading ? (
        <View style={{ marginTop: 49 }}>
          <WalletSkeleton />
        </View>
      ) : (
        <View style={{ position: "relative" }}>
          <Image
            source={require("@assets/images/wallet-bg.png")}
            style={{ position: "absolute" }}
          />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 49,
            }}
          >
            <View style={{ gap: 4 }}>
              <AppText style={{ paddingBottom: 12 }} color={Colors.outlined}>
                Current Balance
              </AppText>
              <AppText size={32} color={Colors.onSecondary}>
                {assetBal}
              </AppText>
              <AppText color={Colors.outlined}>{dollarBal}</AppText>
            </View>
            <Pressable
              onPress={() => setIsVisible(!isVisible)}
              style={styles.balanceVisibilityToggleContainer}
            >
              {isVisible ? <BulkIconShowSvg /> : <BulkIconHideSvg />}
            </Pressable>
          </View>
          <View style={{ flexDirection: "row", gap: 8, paddingTop: 56 }}>
            <AppButton onPress={() => router.push("/(tab)/wallet/deposit" as any)}>
              Deposit
            </AppButton>
            <AppButton
              variant="secondary"
              onPress={() => router.push("/(tab)/wallet/withdraw" as any)}
            >
              Withdraw
            </AppButton>
            <AppButton
              variant="secondary"
              onPress={() => router.push("/(tab)/wallet/transfer" as any)}
            >
              Transfer
            </AppButton>
          </View>

          <KycStatusCard status={user?.kycStatus} />

          <AppSeparatedView style={{ marginTop: 30 }}>
            {walletData?.wallet.balances.map((e, i) => (
              <BalanceAssetCard key={i} asset={e} />
            ))}
          </AppSeparatedView>
        </View>
      )}
    </AppScreenView>
  );
}

function KycStatusCard({ status }: { status?: string }) {
  const isVerified = status === "approved";
  const isPending = status === "pending";

  let level = "Lv0";
  let title = "Starter Account";
  let color = Colors.error;

  if (isVerified) {
    level = "Lv2";
    title = "Verified Account";
    color = Colors.success;
  } else if (isPending) {
    level = "Lv1";
    title = "Account in Review";
    color = "#DB9E38";
  }

  return (
    <Pressable
      onPress={() => router.push("/(auth)/(kyc)/info")}
      style={styles.kycCard}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={[styles.levelBubble, { backgroundColor: Colors.withOp(color, 0.2) }]}>
          <AppText size={10} variant="bold" color={color}>
            {level}
          </AppText>
        </View>
        <View>
          <AppText variant="bold" color={Colors.onSecondary}>
            {title}
          </AppText>
          <AppText size={12} color={Colors.outlined}>
            {isVerified ? "Limits unlocked" : "Complete KYC to unlock limits"}
          </AppText>
        </View>
      </View>
      <EssentialsArrowSvg />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  balanceVisibilityToggleContainer: {
    borderRadius: 100,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    width: 44,
  },
  kycCard: {
    marginTop: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    backgroundColor: Colors.secondary,
    borderWidth: 1,
    borderColor: Colors.hairlineBorder,
  },
  levelBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
});
