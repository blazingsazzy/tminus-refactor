import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { useEffect, useRef, useState } from "react";
import { close } from "@core/store/slices/bottomSheetSlice";
import { useAppDispatch, useAppSelector } from "@core/store/hooks";
import { AppText } from "@shared/components/app-text";
import { Colors } from "@shared/theme/colors";
import { AppButton } from "@shared/components/app-button";
import { EssentialsAddSvg, EssentialsMinusSvg } from "@shared/components/icons";
import { AppDivider } from "@shared/components/app-divider";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  TextInput,
} from "react-native";
import { globalStyles } from "@shared/theme/style";
import { useCreateQuoteMutation } from "@features/trading/api/tradeApi";
import Toast from "react-native-toast-message";
import { formatErrorMessage } from "@shared/utils/helpers";
import { Asset } from "@shared/types";
import { useGetWalletQuery } from "@features/wallet/api/walletApi";
import { useRouter } from "expo-router";
import { useGetAssetsQuery } from "@features/markets/api/marketApi";
import { AppDropdown } from "@shared/components/app-dropdown";
import { useForm } from "react-hook-form";
import { AppTextInput } from "@shared/components/app-text-input";

export function TradeBottomSheet() {
  const dispatch = useAppDispatch();
  const { isOpen, mode, fromAsset, toAsset } = useAppSelector(
    (state) => state.bottomSheet,
  );

  const ref = useRef<BottomSheet>(null);

  useEffect(() => {
    if (isOpen) {
      ref.current?.snapToIndex(1);
    } else {
      ref.current?.close();
    }
  }, [isOpen]);

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      snapPoints={["30%", "85%"]}
      enableOverDrag={false}
      enablePanDownToClose
      backgroundStyle={{ backgroundColor: Colors.surface }}
      onClose={() => dispatch(close())}
    >
      <BottomSheetView>
        <TradeQuoteSheet
          action={mode ?? "buy"}
          asset={{
            from: fromAsset,
            to: toAsset,
          }}
        />
      </BottomSheetView>
    </BottomSheet>
  );
}

function TradeQuoteSheet({
  action: initialAction,
  asset,
}: {
  asset: { from?: Asset; to?: Asset };
  action: "buy" | "sell" | "swap";
}) {
  const [action, setAction] = useState(initialAction);
  const [createQuote, { isLoading }] = useCreateQuoteMutation();
  const { data: walletData, isLoading: isWalletLoading } = useGetWalletQuery();
  const { data: assetsData } = useGetAssetsQuery();
  const [quantity, setQuantity] = useState(0);
  const router = useRouter();
  const dispatch = useAppDispatch();

  console.log(asset.from?.symbol, asset.to?.symbol);
  const { control, watch, setValue } = useForm<any>({
    defaultValues: {
      fromAssetSymbol:
        initialAction === "buy" ? "USDT" : asset.from?.symbol || "BTC",
      toAssetSymbol:
        initialAction === "sell" ? "USDT" : asset.to?.symbol || "BTC",
      amount: "0",
    },
  });

  useEffect(() => {
    setAction(initialAction);
    setQuantity(0);
    if (initialAction === "buy") {
      setValue("fromAssetSymbol", "USDT");
      setValue("toAssetSymbol", asset.to?.symbol || "BTC");
    } else if (initialAction === "sell") {
      setValue("fromAssetSymbol", asset.from?.symbol || "BTC");
      setValue("toAssetSymbol", "USDT");
    }
  }, [initialAction, asset.from, asset.to, setValue]);

  const fromAssetSymbol = watch("fromAssetSymbol");
  const toAssetSymbol = watch("toAssetSymbol");
  const amount = watch("amount");

  const selectedFromAsset = asset?.from;
  const selectedToAsset = asset?.to;

  const availableBalance =
    walletData?.data.wallet.balances.find(
      (b) => b.assetSymbol === fromAssetSymbol,
    )?.available || 0;

  const price = action === "buy"
    ? (selectedToAsset?.priceUsd || 1)
    : (selectedFromAsset?.priceUsd || 1);

  const quantitySwapable = action === "buy"
    ? availableBalance / price
    : availableBalance;

  const generateQuote = async () => {
    const finalAmount = action === "swap"
      ? Number(amount)
      : action === "buy"
        ? Number((quantity * price).toFixed(2))
        : Number(quantity.toFixed(2));
    if (finalAmount <= 0) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please enter a valid amount",
      });
      return;
    }

    try {
      const response = await createQuote({
        type: action,
        fromAmount: finalAmount,
        fromAsset: fromAssetSymbol,
        toAsset: toAssetSymbol,
      }).unwrap();

      const quote = response.data;
      dispatch(close());

      router.push({
        pathname: "/quotation",
        params: {
          quoteId: quote.id,
          fromAsset: quote.fromAsset,
          toAsset: quote.toAsset,
          fromAmount: quote.fromAmount,
          toAmount: quote.toAmount,
          rate: quote.rate,
          expiresAt: quote.expiresAt,
          type: action,
        },
      });
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({
        type: "error",
        text1: "Unable to generate quote",
        text2: error.message,
      });
    }
  };

  // const switchMode = (newMode: "buy" | "sell" | "swap") => {
  //   setAction(newMode);
  //   if (newMode === "buy") {
  //     setValue("fromAssetSymbol", "USDT");
  //     setValue("toAssetSymbol", asset.from?.symbol || "BTC");
  //   } else if (newMode === "sell") {
  //     setValue("fromAssetSymbol", asset.from?.symbol || "BTC");
  //     setValue("toAssetSymbol", "USDT");
  //   }
  // };

  const assetOptions =
    assetsData?.data.map((a: Asset) => ({
      label: `${a.name} (${a.symbol})`,
      value: a.symbol,
    })) || [];

  return (
    <View style={{ gap: 12, paddingBottom: 20 }}>
      {/*<View style={styles.headerButtons}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            action === "buy" && styles.modeButtonActive,
          ]}
          onPress={() => switchMode("buy")}
        >
          <AppText
            color={action === "buy" ? Colors.onPrimary : Colors.disabled}
          >
            Buy
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeButton,
            action === "sell" && styles.modeButtonActive,
          ]}
          onPress={() => switchMode("sell")}
        >
          <AppText
            color={action === "sell" ? Colors.onPrimary : Colors.disabled}
          >
            Sell
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeButton,
            action === "swap" && styles.modeButtonActive,
          ]}
          onPress={() => switchMode("swap")}
        >
          <AppText
            color={action === "swap" ? Colors.onPrimary : Colors.disabled}
          >
            Swap
          </AppText>
        </TouchableOpacity>
      </View>*/}

      <View
        style={[
          globalStyles.alignEnd,
          {
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            gap: 4,
          },
        ]}
      >
        <AppText size={14}>AVAILABLE:</AppText>
        <AppText size={14} color={Colors.onSecondary}>
          {isWalletLoading ? "Loading..." : availableBalance.toFixed(2)}
        </AppText>
        <AppText size={14}>{fromAssetSymbol}</AppText>
      </View>
      <AppDivider color={Colors.hairlineBorder} />

      {action === "swap" ? (
        <View style={{ gap: 16, paddingHorizontal: 16 }}>
          <AppDropdown
            control={control}
            name="fromAssetSymbol"
            label="From"
            options={assetOptions}
          />
          <AppDropdown
            control={control}
            name="toAssetSymbol"
            label="To"
            options={assetOptions}
          />
          <AppTextInput
            control={control}
            name="amount"
            label="Amount"
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
        </View>
      ) : (
        <>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: Colors.background,
              marginHorizontal: 16,
              paddingVertical: 20,
              borderRadius: 16,
              padding: 5,
              paddingLeft: 16,
            }}
          >
            <AppText>Price:</AppText>
            <AppText style={styles.value}>
              {(action === "buy"
                ? (selectedToAsset?.priceUsd ?? 0)
                : (selectedFromAsset?.priceUsd ?? 0)
              ).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </AppText>
          </View>

          <QuantitySelector
            initialQuantity={quantity}
            maxValue={quantitySwapable}
            onQuantityChange={(q) => setQuantity(q)}
          />
        </>
      )}

      <View
        style={[
          globalStyles.row,
          globalStyles.alignEnd,
          { marginHorizontal: 16, marginTop: 8 },
        ]}
      >
        <AppText size={14}>ESTIMATED TOTAL:</AppText>
        <AppText size={14} color={Colors.onSecondary} style={{ marginLeft: 4 }}>
          {action === "swap"
            ? (
              (Number(amount) * (selectedFromAsset?.priceUsd || 0)) /
              (selectedToAsset?.priceUsd || 1)
            ).toFixed(8)
            : (quantity * price).toFixed(2)}{" "}
          {action === "swap" ? toAssetSymbol : "USDT"}
        </AppText>
      </View>

      <AppButton
        loading={isLoading}
        style={{ marginHorizontal: 16, marginVertical: 20 }}
        variant="outline"
        onPress={generateQuote}
      >
        Generate Quote
      </AppButton>
    </View>
  );
}

const PERCENTAGES = [25, 50, 75, 100];

export function QuantitySelector({
  maxValue,
  initialQuantity,
  onQuantityChange,
}: {
  maxValue?: number;
  initialQuantity?: number;
  onQuantityChange?: (quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(initialQuantity ?? 0);
  const [activePercent, setActivePercent] = useState<number | null>(null);

  useEffect(() => {
    setQuantity(initialQuantity ?? 0);
    setActivePercent(null);
  }, [initialQuantity, maxValue]);

  const handlePercent = (pct: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const newQuantity = Number(((pct / 100) * (maxValue ?? 0)).toFixed(2));
    setQuantity(newQuantity);
    onQuantityChange?.(newQuantity);
    setActivePercent(pct);
  };

  const handleIncrement = () => {
    const newQuantity = Number(Math.min(
      quantity + (maxValue ?? 1) * 0.01,
      maxValue ?? 1,
    ).toFixed(2));
    setQuantity(newQuantity);
    onQuantityChange?.(newQuantity);
    setActivePercent(null);
  };

  const handleDecrement = () => {
    const newQuantity = Number(Math.max(quantity - (maxValue ?? 1) * 0.01, 0).toFixed(2));
    setQuantity(newQuantity);
    onQuantityChange?.(newQuantity);
    setActivePercent(null);
  };

  return (
    <View style={styles.quantitySelector}>
      <View style={styles.topRow}>
        <AppText style={styles.label}>Quantity</AppText>
        <TextInput style={[styles.value, { flex: 1, }]}>
          {quantity.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </TextInput>
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={{
              justifyContent: "center",
              alignItems: "center",
              borderBottomLeftRadius: 16,
              borderTopLeftRadius: 16,
              padding: 8,
            }}
            onPress={handleIncrement}
            activeOpacity={0.7}
          >
            <EssentialsAddSvg color={Colors.outlined} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDecrement}
            activeOpacity={0.7}
            style={{
              justifyContent: "center",
              alignItems: "center",
              borderBottomRightRadius: 16,
              borderTopRightRadius: 16,
              padding: 8,
            }}
          >
            <EssentialsMinusSvg color={Colors.outlined} />
          </TouchableOpacity>
        </View>
      </View>
      <AppDivider color={Colors.withOp(Colors.surface, 0.5)} />
      <View style={styles.percentRow}>
        {PERCENTAGES.map((pct) => (
          <TouchableOpacity
            key={pct}
            onPress={() => handlePercent(pct)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.percentPill,
                activePercent === pct && styles.percentPillActive,
              ]}
            >
              <AppText
                style={[
                  styles.percentText,
                  activePercent === pct && styles.percentTextActive,
                ]}
              >
                {pct}%
              </AppText>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerButtons: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: Colors.background,
  },
  modeButtonActive: {
    backgroundColor: Colors.primary,
  },
  quantitySelector: {
    alignItems: "stretch",
    backgroundColor: Colors.background,
    marginHorizontal: 16,
    borderRadius: 16,
    paddingVertical: 16,
    paddingTop: 6,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  label: {
    color: "#8a8f9b",
    fontSize: 15,
    fontWeight: "500",
    letterSpacing: 0.3,
    flex: 1,
  },
  value: {
    color: "#e8eaf0",
    fontSize: 22,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginRight: 16,
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 8,
  },
  percentRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  percentPill: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 100,
    backgroundColor: "transparent",
  },
  percentPillActive: {
    backgroundColor: "#2e3440",
  },
  percentText: {
    color: "#5a6070",
    fontSize: 13,
    fontWeight: "500",
  },
  percentTextActive: {
    color: "#c8cdd8",
  },
});
