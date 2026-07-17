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
  useRequestTransferMutation,
} from "@features/wallet/api/walletApi";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import Toast from "react-native-toast-message";
import { AntDesign } from "@expo/vector-icons";

export default function Transfer() {
  const [step, setStep] = useState<"input" | "confirm" | "success">("input");
  const [requestTransfer, { isLoading: isTransferring }] = useRequestTransferMutation();
  const { data: walletData, refetch: refetchWallet } = useGetWalletQuery();
  const { refetch: refetchTransactions } = useGetTransactionsQuery({});
  const [createdTxId, setCreatedTxId] = useState<string | null>(null);

  const { control, watch, setValue, trigger } = useForm({
    defaultValues: {
      asset: "USDT",
      amount: "",
      recipient: "",
      pin: "",
    },
  });

  const selectedAsset = watch("asset");
  const amount = watch("amount");
  const recipient = watch("recipient");
  const pin = watch("pin");

  const balances = walletData?.data?.wallet?.balances || [];
  const currentBalance = balances.find((b) => b.assetSymbol === selectedAsset)?.available || 0;

  const assetOptions = balances.map((b) => ({
    label: `${b.assetSymbol} (Available: ${b.available.toFixed(4)})`,
    value: b.assetSymbol,
  }));

  const handleNextStep = async () => {
    const isAssetValid = await trigger("asset");
    const isAmountValid = await trigger("amount");
    const isRecipientValid = await trigger("recipient");

    if (!isAssetValid || !isAmountValid || !isRecipientValid) {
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
        text2: `You do not have enough ${selectedAsset} to perform this transfer.`,
      });
      return;
    }

    if (!recipient.trim()) {
      Toast.show({
        type: "error",
        text1: "Recipient Required",
        text2: "Please enter the recipient's email, phone, or address.",
      });
      return;
    }

    setStep("confirm");
  };

  const handleTransfer = async () => {
    if (pin.length !== 4) {
      Toast.show({
        type: "error",
        text1: "PIN Required",
        text2: "Please enter your 4-digit transaction PIN.",
      });
      return;
    }

    try {
      const response = await requestTransfer({
        assetSymbol: selectedAsset,
        amount: Number(amount),
        recipient: recipient.trim(),
        pin: pin,
      }).unwrap();

      // Get the transaction ID from response.data.transaction.id
      setCreatedTxId(response.data.transaction.id);
      refetchWallet();
      refetchTransactions();
      setStep("success");
    } catch (e) {
      const error = formatErrorMessage(e);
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
            title="Transfer Crypto"
            subtitle="Send digital assets to another user instantly and free."
          />
          <ScrollView style={{ flex: 1, marginTop: 24 }} showsVerticalScrollIndicator={false}>
            <View style={{ gap: 20 }}>
              <AppDropdown
                control={control as any}
                name="asset"
                label="Asset"
                options={assetOptions.length > 0 ? assetOptions : [{ label: "USDT", value: "USDT" }]}
              />

              <View style={{ position: "relative" }}>
                <AppTextInput
                  control={control as any}
                  name="amount"
                  label="Amount"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  surfix={
                    <Pressable onPress={handleSetMax} style={styles.maxBtn}>
                      <AppText size={12} variant="bold" color={Colors.primary}>
                        MAX
                      </AppText>
                    </Pressable>
                  }
                />
              </View>

              <AppTextInput
                control={control as any}
                name="recipient"
                label="Recipient"
                placeholder="Email, phone number, or address"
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
            title="Confirm Transfer"
            subtitle="Please review the details below before entering your PIN."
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
                <AppText color={Colors.text}>Recipient</AppText>
                <AppText
                  variant="medium"
                  color={Colors.onSecondary}
                  numberOfLines={1}
                  style={{ maxWidth: 180 }}
                >
                  {recipient}
                </AppText>
              </View>
              <View style={styles.confirmRow}>
                <AppText color={Colors.text}>Transfer Fee</AppText>
                <AppText variant="bold" color={Colors.primary}>
                  Free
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
              loading={isTransferring}
              disabled={pin.length !== 4 || isTransferring}
              onPress={handleTransfer}
            >
              Confirm Transfer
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
            Transfer Successful
          </AppText>
          <AppText
            color={Colors.outlined}
            style={{ textAlign: "center", marginTop: 8, paddingHorizontal: 20 }}
          >
            Your transfer of {amount} {selectedAsset} to {recipient} has been completed.
          </AppText>

          <View style={styles.successCard}>
            <View style={styles.confirmRow}>
              <AppText color={Colors.text}>Amount</AppText>
              <AppText variant="bold" color={Colors.onSecondary}>
                {amount} {selectedAsset}
              </AppText>
            </View>
            <View style={styles.confirmRow}>
              <AppText color={Colors.text}>Recipient</AppText>
              <AppText variant="medium" color={Colors.onSecondary} numberOfLines={1} style={{ maxWidth: 180 }}>
                {recipient}
              </AppText>
            </View>
            <View style={styles.confirmRow}>
              <AppText color={Colors.text}>Status</AppText>
              <AppText variant="bold" color={Colors.primary}>
                Completed
              </AppText>
            </View>
            {createdTxId && (
              <View style={styles.confirmRow}>
                <AppText color={Colors.text}>Transaction ID</AppText>
                <AppText variant="medium" color={Colors.onSecondary} numberOfLines={1} style={{ maxWidth: 150 }}>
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
