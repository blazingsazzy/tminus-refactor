import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { SectionHeader } from "@features/settings";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { AppDropdown } from "@shared/components/app-dropdown";
import { AppTextInput } from "@shared/components/app-text-input";
import AppOtpInput from "@shared/components/app-otp-input";
import {
  useGetWalletQuery,
  useGetTransactionsQuery,
  useRequestWithdrawalMutation,
} from "@features/wallet/api/walletApi";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import Toast from "react-native-toast-message";
import { AntDesign } from "@expo/vector-icons";

const NETWORKS: Record<string, string[]> = {
  BTC: ["Bitcoin Mainnet", "Lightning Network"],
  ETH: ["Ethereum Mainnet", "Ethereum Sepolia (Demo)"],
  USDT: ["TRON (TRC20)", "Ethereum (ERC20)", "BNB Smart Chain (BEP20)"],
  USDC: ["Ethereum (ERC20)", "Solana", "Polygon"],
};

export default function Withdraw() {
  const [step, setStep] = useState<"input" | "confirm" | "success">("input");
  const [requestWithdrawal, { isLoading: isWithdrawing }] = useRequestWithdrawalMutation();
  const { data: walletData, refetch: refetchWallet } = useGetWalletQuery();
  const { refetch: refetchTransactions } = useGetTransactionsQuery({});
  const [createdTxId, setCreatedTxId] = useState<string | null>(null);

  const { control, watch, setValue, trigger } = useForm({
    defaultValues: {
      asset: "USDT",
      amount: "",
      network: "TRON (TRC20)",
      address: "",
      pin: "",
    },
  });

  const selectedAsset = watch("asset");
  const amount = watch("amount");
  const network = watch("network");
  const address = watch("address");
  const pin = watch("pin");

  const balances = walletData?.data?.wallet?.balances || [];
  const currentBalance = balances.find((b) => b.assetSymbol === selectedAsset)?.available || 0;

  // Dynamically update network selection when asset changes
  useEffect(() => {
    const networks = NETWORKS[selectedAsset] || ["Ethereum Mainnet"];
    setValue("network", networks[0]);
  }, [selectedAsset, setValue]);

  const assetOptions = balances.map((b) => ({
    label: `${b.assetSymbol} (Available: ${b.available.toFixed(4)})`,
    value: b.assetSymbol,
  }));

  const networkOptions = (NETWORKS[selectedAsset] || ["Ethereum Mainnet"]).map((net) => ({
    label: net,
    value: net,
  }));

  const handleNextStep = async () => {
    const isAssetValid = await trigger("asset");
    const isAmountValid = await trigger("amount");
    const isAddressValid = await trigger("address");
    const isNetworkValid = await trigger("network");

    if (!isAssetValid || !isAmountValid || !isAddressValid || !isNetworkValid) {
      return;
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Toast.show({
        type: "error",
        text1: "Invalid Amount",
        text2: "Please enter a valid amount greater than 0.",
      });
      return;
    }

    if (numAmount > currentBalance) {
      Toast.show({
        type: "error",
        text1: "Insufficient Balance",
        text2: `You do not have enough ${selectedAsset} to perform this withdrawal.`,
      });
      return;
    }

    if (!address.trim()) {
      Toast.show({
        type: "error",
        text1: "Address Required",
        text2: "Please enter a valid destination address.",
      });
      return;
    }

    setStep("confirm");
  };

  const handleWithdraw = async () => {
    if (pin.length !== 4) {
      Toast.show({
        type: "error",
        text1: "PIN Required",
        text2: "Please enter your 4-digit transaction PIN.",
      });
      return;
    }

    try {
      const response = await requestWithdrawal({
        assetSymbol: selectedAsset,
        amount: Number(amount),
        address: address,
        network: network,
      }).unwrap();

      setCreatedTxId(response.data.id);
      refetchWallet();
      refetchTransactions();
      setStep("success");
    } catch (e) {
      const error = formatErrorMessage(e);
      console.log(selectedAsset, amount, address, network);
      Toast.show({ type: "error", text1: error.error, text2: error.message });
    }
  };

  const handleSetMax = () => {
    setValue("amount", currentBalance.toString());
  };

  return (
    <AppScreenView
      header={
        <AppHeader
          onlyShowBackButton={step !== "success"}
          onBackPress={() => {
            if (step === "confirm") {
              setStep("input");
            } else {
              router.back();
            }
          }}
        />
      }
      hasSafeArea={false}
      padding={{ horizontal: 20 }}
    >
      {step === "input" && (
        <>
          <SectionHeader
            title="Withdraw Crypto"
            subtitle="Withdrawals require verification and transaction PIN."
          />
          <ScrollView style={{ flex: 1, marginTop: 24 }} showsVerticalScrollIndicator={false}>
            <View style={{ gap: 20 }}>
              <AppDropdown
                control={control as any}
                name="asset"
                label="Asset"
                options={assetOptions.length > 0 ? assetOptions : [{ label: "USDT", value: "USDT" }]}
              />

              <AppDropdown
                control={control as any}
                name="network"
                label="Network"
                options={networkOptions}
              />

              <AppTextInput
                control={control as any}
                name="amount"
                label="Amount"
                placeholder="0.00"
                keyboardType="decimal-pad"
              />

              <AppTextInput
                control={control as any}
                name="address"
                label="Destination Address"
                placeholder="Enter wallet address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </ScrollView>
          <View style={{ paddingBottom: 20 }}>
            <AppButton onPress={handleNextStep}>Continue</AppButton>
          </View>
        </>
      )}

      {step === "confirm" && (
        <>
          <SectionHeader
            title="Confirm Withdrawal"
            subtitle="Review every detail before submitting."
          />
          <ScrollView style={{ flex: 1, marginTop: 24 }} showsVerticalScrollIndicator={false}>
            <View style={styles.confirmCard}>
              <View style={styles.confirmRow}>
                <AppText color={Colors.text}>Amount</AppText>
                <AppText variant="bold" color={Colors.onSecondary}>
                  {amount} {selectedAsset}
                </AppText>
              </View>
              <View style={styles.confirmRow}>
                <AppText color={Colors.text}>Network</AppText>
                <AppText variant="medium" color={Colors.onSecondary}>
                  {network}
                </AppText>
              </View>
              <View style={styles.confirmRow}>
                <AppText color={Colors.text}>Address</AppText>
                <AppText
                  variant="medium"
                  color={Colors.onSecondary}
                  numberOfLines={1}
                  style={{ maxWidth: 180 }}
                >
                  {address}
                </AppText>
              </View>
              <View style={styles.confirmRow}>
                <AppText color={Colors.text}>Network Fee</AppText>
                <AppText variant="medium" color={Colors.onSecondary}>
                  0.00 {selectedAsset} (Demo Free)
                </AppText>
              </View>
            </View>

            <View style={{ marginTop: 32 }}>
              <AppOtpInput
                numberOfDigits={4}
                onTextChange={(text) => setValue("pin", text)}
                label="Transaction PIN"
              />
            </View>
          </ScrollView>
          <View style={{ paddingBottom: 20 }}>
            <AppButton
              loading={isWithdrawing}
              disabled={pin.length !== 4 || isWithdrawing}
              onPress={handleWithdraw}
            >
              Confirm Withdrawal
            </AppButton>
          </View>
        </>
      )}

      {step === "success" && (
        <View style={styles.successContainer}>
          <View style={styles.successIconBox}>
            <AntDesign name="check-circle" size={64} color={Colors.success} />
          </View>
          <AppText size={24} variant="bold" color={Colors.onSecondary} style={{ marginTop: 24 }}>
            Withdrawal submitted
          </AppText>
          <AppText
            color={Colors.outlined}
            style={{ textAlign: "center", marginTop: 8, paddingHorizontal: 20 }}
          >
            Finance review can approve or reject this request.
          </AppText>

          <View style={styles.successCard}>
            <View style={styles.confirmRow}>
              <AppText color={Colors.text}>Amount</AppText>
              <AppText variant="bold" color={Colors.onSecondary}>
                {amount} {selectedAsset}
              </AppText>
            </View>
            <View style={styles.confirmRow}>
              <AppText color={Colors.text}>Status</AppText>
              <AppText variant="bold" color={Colors.primary}>
                Pending review
              </AppText>
            </View>
            {createdTxId && (
              <View style={styles.confirmRow}>
                <AppText color={Colors.text}>Request ID</AppText>
                <AppText variant="medium" color={Colors.onSecondary}>
                  {createdTxId}
                </AppText>
              </View>
            )}
          </View>

          <View style={styles.successButtons}>
            <AppButton
              onPress={() => {
                if (createdTxId) {
                  router.dismissTo(`/(tab)/wallet`);
                  router.push(`/transaction-detail?id=${createdTxId}` as any);
                } else {
                  router.dismissTo(`/(tab)/wallet`);
                }
              }}
            >
              View Transaction
            </AppButton>
            <AppButton
              variant="secondary"
              onPress={() => router.dismissTo("/(tab)/wallet")}
              style={{ marginTop: 12 }}
            >
              Back to Wallet
            </AppButton>
          </View>
        </View>
      )}
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  maxBtn: {
    position: "absolute",
    right: 16,
    top: 38,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  confirmCard: {
    backgroundColor: Colors.background,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.hairlineBorder,
    gap: 16,
  },
  confirmRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 40,
  },
  successIconBox: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.withOp(Colors.success, 0.15),
    alignItems: "center",
    justifyContent: "center",
  },
  successCard: {
    width: "100%",
    backgroundColor: Colors.background,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.hairlineBorder,
    gap: 16,
    marginTop: 32,
  },
  successButtons: {
    width: "100%",
    marginTop: "auto",
    paddingTop: 40,
  },
});
