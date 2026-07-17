import { Colors } from "@shared/theme/colors";
import { globalStyles } from "@shared/theme/style";
import { MarketTrade, OrderBookLevel } from "@shared/types";
import CandleChartScaffold from "../components/CandleChartScaffold";
import { EssentialsSwapSvg } from "@shared/components/icons";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import TabHeader from "@shared/components/tab-header";
import { TradesSkeleton } from "@shared/components/app-shimmer";
import {
  useGetAssetCandlesQuery,
  useGetAssetDetailQuery,
  useGetAssetOrderBookQuery,
  useGetAssetTradesQuery,
} from "@features/markets/api/marketApi";
import { open } from "@core/store/slices/bottomSheetSlice";
import { useAppDispatch } from "@core/store/hooks";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import { SvgUri } from "react-native-svg";
import { getAssetIconUrl } from "@shared/utils/utils";

type Interval = "1m" | "5m" | "15m" | "1h" | "1d";

export default function Trades() {
  const [interval, setInterval] = useState<Interval>("1m");
  const { symbol } = useLocalSearchParams<{ symbol?: string }>();
  const [activeTab, setActiveTab] = useState<"book" | "trades">("book");

  const { data: assetData } = useGetAssetDetailQuery(symbol ?? "BTC", {
    pollingInterval: 3000,
  });
  const { data, isLoading } = useGetAssetCandlesQuery(
    { symbol: symbol ?? "BTC", interval: interval },
    { pollingInterval: 3000 },
  );

  const { data: bookData } = useGetAssetOrderBookQuery(
    { symbol: symbol ?? "BTC" },
    { pollingInterval: 3000 },
  );

  const { data: tradesData } = useGetAssetTradesQuery(
    { symbol: symbol ?? "BTC" },
    { pollingInterval: 3000 },
  );

  const { data: usdtAssetData } = useGetAssetDetailQuery("USDT");

  const slicedData = data?.slice(0, 30);

  const isNegative = assetData?.change24h ?? 0 < 0;

  const dispatch = useAppDispatch();

  const openBottomSheet = (action: "buy" | "sell" | "swap") => {
    const fromAsset = action === "buy" ? usdtAssetData : assetData;
    const toAsset = action === "buy" ? assetData : usdtAssetData;

    dispatch(
      open({
        mode: action,
        fromAsset,
        toAsset,
      }),
    );
  };

  return (
    <AppScreenView
      hasSafeArea={false}
      hasScroll
      header={<TabHeader isTradeView symbol={symbol} />}
      background={Colors.onSecondary}
    >
      {(!assetData || !bookData || !tradesData) ? (
        <TradesSkeleton />
      ) : (
        <>
          <View
            style={{
              backgroundColor: Colors.surface,
            }}>
            <View
              style={{
                paddingHorizontal: 20,
                paddingTop: 20,
              }}
            >
              <View style={[globalStyles.row, { gap: 8 }]}>
                <SvgUri uri={getAssetIconUrl(assetData.symbol)} width={24} height={24} />
                <AppText size={28} variant="bold" color={Colors.onSecondary}>
                  {assetData?.priceUsd}
                </AppText>
                <AppText
                  color={isNegative ? Colors.error : Colors.success}
                >{`${isNegative ? "" : "+"}${assetData?.change24h}%`}</AppText>
              </View>
              <View style={[globalStyles.row, { gap: 4 }]}>
                <EssentialsSwapSvg />
                <AppText color={Colors.text}>{assetData?.symbol}/USD</AppText>
              </View>
            </View>
            <CandleChartScaffold data={slicedData ?? []} isLoading={isLoading} />
          </View>
          <View>
            <View style={{ flexDirection: "row" }}>
              {["1m", "5m", "15m", "1h", "1d"].map((v, i) => (
                <TouchableOpacity
                  key={v}
                  onPress={() => setInterval(v as Interval)}
                  style={{
                    paddingVertical: 12,
                    paddingHorizontal: 28,
                    backgroundColor: interval === v ? "#252E35" : Colors.surface,
                    flex: 1,
                    alignItems: "center",
                    borderRightWidth: i !== 4 ? 1 : 0,
                    borderRightColor: Colors.hairlineBorder,
                  }}
                >
                  <AppText
                    size={12}
                    color={interval === v ? Colors.onSecondary : Colors.outlined}
                  >
                    {v}
                  </AppText>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.buySellContainer}>
              <TouchableOpacity
                style={styles.buyButton}
                onPress={() => openBottomSheet("buy")}
              >
                <AppText size={14} color={Colors.onPrimary}>
                  Buy
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.sellButton}
                onPress={() => openBottomSheet("sell")}
              >
                <AppText size={14} color={Colors.onPrimary}>
                  Sell
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.swapButton}
                onPress={() => openBottomSheet("swap")}
              >
                <AppText size={14} color={Colors.onSecondary}>
                  Swap
                </AppText>
              </TouchableOpacity>
            </View>

            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tabButton, activeTab === "book" && styles.activeTab]}
                onPress={() => setActiveTab("book")}
              >
                <AppText
                  size={14}
                  color={activeTab === "book" ? Colors.surface : Colors.text}
                >
                  Order Books
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.tabButton,
                  activeTab === "trades" && styles.activeTab,
                ]}
                onPress={() => setActiveTab("trades")}
              >
                <AppText
                  size={14}
                  color={activeTab === "trades" ? Colors.surface : Colors.text}
                >
                  Market Trades
                </AppText>
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }}>
              {activeTab === "book" ? (
                <View style={[globalStyles.row]}>
                  <BookComponent isAsk={false} data={bookData?.data.bids ?? []} />
                  <BookComponent isAsk={true} data={bookData?.data.asks ?? []} />
                </View>
              ) : (
                <MarketTradesComponent data={tradesData?.data ?? []} />
              )}
            </View>
          </View>
        </>
      )}
    </AppScreenView>
  );
}

function MarketTradesComponent({ data }: { data: MarketTrade[] }) {
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderColor: Colors.withOp(Colors.surface, 0.05),
      }}
    >
      <View
        style={[
          globalStyles.row,
          {
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 12,
          },
        ]}
      >
        <View style={{ flex: 1, gap: 8, alignItems: "stretch" }}>
          <AppText
            color={Colors.outlined}
            size={12}
            style={{
              borderColor: Colors.withOp(Colors.surface, 0.05),
              borderTopWidth: 1,
              paddingVertical: 4,
              borderBottomWidth: 1,
              paddingLeft: 8,
            }}
          >
            Price (USD)
          </AppText>
          <View
            style={{
              paddingLeft: 8,
            }}
          >
            {data.map((trade, i) => (
              <AppText
                color={trade.side === "buy" ? Colors.success : Colors.error}
                size={14}
                key={i}
              >
                {trade.priceUsd}
              </AppText>
            ))}
          </View>
        </View>
        <View
          style={{
            width: 1,
            height: "100%",
            backgroundColor: Colors.withOp(Colors.surface, 0.05),
          }}
        />
        <View style={{ flex: 1, gap: 8, alignItems: "stretch" }}>
          <AppText
            color={Colors.outlined}
            size={12}
            style={{
              borderColor: Colors.withOp(Colors.surface, 0.05),
              borderTopWidth: 1,
              paddingVertical: 4,
              borderBottomWidth: 1,
              paddingLeft: 8,
            }}
          >
            Amount
          </AppText>
          <View
            style={{
              paddingLeft: 8,
            }}
          >
            {data.map((trade, i) => (
              <AppText size={14} key={i}>
                {trade.amount.toFixed(2)}
              </AppText>
            ))}
          </View>
        </View>
        <View
          style={{
            width: 1,
            height: "100%",
            backgroundColor: Colors.withOp(Colors.surface, 0.05),
          }}
        />
        <View
          style={{
            flex: 1,
            gap: 8,
            alignItems: "stretch",
          }}
        >
          <AppText
            color={Colors.outlined}
            size={14}
            style={{
              paddingLeft: 8,
              paddingVertical: 4,
              borderColor: Colors.withOp(Colors.surface, 0.05),
              borderTopWidth: 1,
              borderBottomWidth: 1,
            }}
          >
            Time
          </AppText>
          <View
            style={{
              paddingLeft: 8,
            }}
          >
            {data.map((trade, i) => (
              <AppText key={i}>
                {new Date(trade.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: true,
                })}
              </AppText>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

function BookComponent({
  isAsk,
  data,
}: {
  isAsk: boolean;
  data: OrderBookLevel[];
}) {
  return (
    <View
      style={{
        flex: 1,
        borderColor: Colors.withOp(Colors.surface, 0.05),
        borderRightWidth: !isAsk ? 0.5 : 0,
        borderLeftWidth: isAsk ? 0.5 : 0,
      }}
    >
      <AppText
        style={{
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: Colors.withOp(Colors.surface, 0.05),
          paddingVertical: 6,
          paddingHorizontal: 16,
        }}
      >
        {isAsk ? "Ask" : "Bid"}
      </AppText>
      <View style={{ margin: 12, marginBottom: 0 }}>
        {data.map((e, i) => (
          <View style={[globalStyles.row, styles.bookComponent]} key={i}>
            <AppText color={Colors.surface}>{e.priceUsd}</AppText>
            <AppText color={!isAsk ? Colors.success : Colors.error}>
              {e.amount}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bookComponent: {
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 2,
  },
  buySellContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  buyButton: {
    backgroundColor: Colors.success,
    paddingVertical: 15,
    flex: 1,
    alignItems: "center",
  },
  swapButton: {
    backgroundColor: Colors.background,
    paddingVertical: 15,
    flex: 1,
    alignItems: "center",
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: Colors.hairlineBorder,
  },
  sellButton: {
    backgroundColor: Colors.error,
    paddingVertical: 15,
    flex: 1,
    alignItems: "center",
  },
  tabContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.secondary,
  },
  tabButton: {
    paddingVertical: 16,
    flex: 1,
    alignItems: "center",
    backgroundColor: Colors.onSecondary,
  },
  activeTab: {
    backgroundColor: "#F1F4F6",
  },
});
