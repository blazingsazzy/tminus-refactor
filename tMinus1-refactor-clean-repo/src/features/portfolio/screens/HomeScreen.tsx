import { Colors } from "@shared/theme/colors";
import HomeCard, { TrendingAssetCard } from "../components/HomeCard";
import {
  HomeCreditDebitCardSvg,
  HomeP2pTradingSvg,
  Property1DepositProperty2MiconSvg,
  Property1GridProperty2MiconSvg,
  Property1LaunchpadProperty2MiconSvg,
  Property1LiquidSwapProperty2EnabledSvg,
  Property1MarginProperty2EnabledSvg,
  Property1MoreProperty2MiconSvg,
  Property1ReferralProperty2MiconSvg,
  Property1SavingsProperty2EnabledSvg,
} from "@shared/components/icons";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { Redirect } from "expo-router";
import { FC } from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import { SvgProps } from "react-native-svg";
import { useAppSelector } from "@core/store/hooks";
import TabHeader from "@shared/components/tab-header";
import { AppSeparatedView } from "@shared/components/app-separated-view";
import {
  useGetAssetsQuery,
  useGetTrendingAssetsQuery,
} from "@features/markets/api/marketApi";
import { AppRefreshControl } from "@shared/components/app-refresh-control";

export default function Home() {
  const { user } = useAppSelector((state) => state.session);
  const { data: trendingAssetsData, refetch: refetchTrending, isFetching: isFetchingTrending } = useGetTrendingAssetsQuery();
  const { data: recentAssetsData, refetch: refetchRecent, isFetching: isFetchingRecent } = useGetAssetsQuery({
    limit: 5,
    sort: "change24h",
    include: "sparkline",
  });

  const handleRefresh = () => {
    refetchTrending();
    refetchRecent();
  };

  const isRefreshing = isFetchingTrending || isFetchingRecent;

  if (!user) {
    return <Redirect href="/(auth)" />;
  }

  const trendingAssets = trendingAssetsData?.data;
  const recentAssets = recentAssetsData?.data;
  return (
    <AppScreenView
      background={Colors.onSecondary}
      useViewAsScrollView
      hasSafeArea={false}
      header={<TabHeader />}
    >
      <View style={styles.tools}>
        <View style={styles.toolRow}>
          <Tool icon={Property1DepositProperty2MiconSvg} label="Deposit" />
          <Tool icon={Property1ReferralProperty2MiconSvg} label="Refferal" />
          <Tool icon={Property1GridProperty2MiconSvg} label="Grid Trading" />
          <Tool icon={Property1MarginProperty2EnabledSvg} label="Margin" />
        </View>
        <View style={styles.toolRow}>
          <Tool icon={Property1LaunchpadProperty2MiconSvg} label="Launchpad" />
          <Tool icon={Property1SavingsProperty2EnabledSvg} label="Savings" />
          <Tool
            icon={Property1LiquidSwapProperty2EnabledSvg}
            label="Liquid Swap"
          />
          <Tool icon={Property1MoreProperty2MiconSvg} label="More" />
        </View>
      </View>
      <ScrollView
        refreshControl={
          <AppRefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.cardContainer}>
          <HomeCard
            title="P2P Trading"
            subTitle="Bank Transfer, Paypal Revoutionfafada"
            onPress={() => {}}
            icon={HomeP2pTradingSvg}
            alignment={{ top: 5 }}
          />
          <HomeCard
            title="Credit/Debit Card"
            subTitle="Visa, Mastercard"
            onPress={() => {}}
            icon={HomeCreditDebitCardSvg}
          />
        </View>
        <View style={{ marginTop: 28, paddingHorizontal: 20 }}>
          <AppText variant="bold" size={18} color={Colors.surface}>
            Recent Coins
          </AppText>
        </View>
        <AppSeparatedView
          contentContainerStyle={{
            padding: 20,
            paddingHorizontal: 20,
            paddingVertical: 16,
          }}
          direction="horizontal"
          isScrollable
          separator="space"
        >
          {recentAssets &&
            recentAssets.length > 0 &&
            recentAssets.map((asset, index) => (
              <TrendingAssetCard key={index} asset={asset} />
            ))}
        </AppSeparatedView>
        <View style={{ marginTop: 16, paddingHorizontal: 20 }}>
          <AppText variant="bold" size={18} color={Colors.surface}>
            Top Coins
          </AppText>
        </View>
        <AppSeparatedView
          contentContainerStyle={{
            padding: 20,
            backgroundColor: Colors.onSecondary,
          }}
          direction="horizontal"
          isScrollable
          separator="space"
        >
          {trendingAssets &&
            trendingAssets.length > 0 &&
            trendingAssets.map((asset, index) => (
              <TrendingAssetCard key={index} asset={asset} />
            ))}
        </AppSeparatedView>
      </ScrollView>
    </AppScreenView>
  );
}

function Tool({ icon, label }: { icon: FC<SvgProps>; label: string }) {
  const Icon = icon;
  return (
    <View style={styles.tool}>
      <Icon style={styles.toolIcon} />
      <AppText color={Colors.onSecondary} size={12}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tools: {
    backgroundColor: Colors.surface,
    paddingVertical: 20,
    gap: 20,
  },
  toolRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
  },
  tool: {
    alignItems: "center",
  },
  toolIcon: {
    shadowColor: "#5ED5A8",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  cardContainer: {
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
});
