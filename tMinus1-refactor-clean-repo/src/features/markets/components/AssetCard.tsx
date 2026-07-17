import { Colors } from "@shared/theme/colors";
import { globalStyles } from "@shared/theme/style";
import { Asset } from "@shared/types";
import { getAssetIconUrl } from "@shared/utils/utils";
import { AppAssetChart } from "@shared/components/app-asset-chart";
import { AppText } from "@shared/components/app-text";
import { useGetAssetDetailQuery } from "@features/markets/api/marketApi";
import { router } from "expo-router";
import { StyleSheet, View, Pressable } from "react-native";
import { SvgUri } from "react-native-svg";

export default function AssetCard({ asset }: { asset: Asset }) {
  const { data, isLoading } = useGetAssetDetailQuery(asset.symbol, { pollingInterval: 3000 });
  const chartData: { value: number; timestamp: number }[] =
    data?.chart.map((e, i) => ({ value: e.priceUsd, timestamp: new Date(e.time).getTime() })) || [];

  const changeIsNegative = asset.change24h < 0;

  return (
    <Pressable style={styles.container} onPress={() => {
      router.replace(`/trades?symbol=${asset.symbol}`);
    }}>
      <View style={{ flexDirection: "row", gap: 13, alignItems: "center" }}>
        <SvgUri uri={getAssetIconUrl(asset.symbol)} width={40} height={40} />
        <View style={styles.titleContainer}>
          <AppText variant="bold" color={Colors.onSecondary}>
            {asset.name}
          </AppText>
          <AppText>{asset.symbol}</AppText>
        </View>
      </View>
      <View style={[{ flex: 1 }, globalStyles.center]}>
        {isLoading ? (
          <AppText>Loading chart...</AppText>
        ) : (
          <AppAssetChart
            data={chartData}
            color={changeIsNegative ? Colors.error : Colors.success}
          />
        )}
      </View>
      <View
        style={{ justifyContent: "center", alignItems: "flex-end", gap: 4 }}
      >
        <AppText color={Colors.onSecondary} variant="bold">
          {asset.priceUsd}
        </AppText>
        <AppText
          color={changeIsNegative ? Colors.error : Colors.success}
        >{`${changeIsNegative ? "" : "+"}${asset.change24h.toFixed(2)}%`}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 12.9,
    alignItems: "center",
  },
  titleContainer: {
    gap: 4,
  },
});
