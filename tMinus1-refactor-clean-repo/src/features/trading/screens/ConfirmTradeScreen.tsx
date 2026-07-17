import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { useExecuteTradeMutation } from "@features/trading/api/tradeApi";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { useForm } from "react-hook-form";
import { SectionHeader } from "@features/settings";
import AppOtpInput from "@shared/components/app-otp-input";
import { useGetTransactionsQuery, useGetWalletQuery } from "@features/wallet/api/walletApi";

export default function Quotation() {
  const {
    quoteId,
    fromAsset,
    toAsset,
    fromAmount,
    toAmount,
    rate,
    expiresAt,
    type,
  } = useLocalSearchParams();
  const [executeTrade, { isLoading: isExecuting }] = useExecuteTradeMutation();
  const { refetch: refetchWallet } = useGetWalletQuery();
  const { refetch: refetchTransactions } = useGetTransactionsQuery({});
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(0);

  const { handleSubmit, setValue } = useForm({
    defaultValues: {
      pin: "",
    },
  });

  useEffect(() => {
    if (expiresAt) {
      const expiry = new Date(expiresAt as string).getTime();
      const interval = setInterval(() => {
        const now = new Date().getTime();
        const diff = Math.max(0, Math.floor((expiry - now) / 1000));
        setTimeLeft(diff);
        if (diff === 0) {
          clearInterval(interval);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [expiresAt]);

  const handleConfirm = async (data: { pin: string }) => {
    if (!data.pin) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please enter your PIN",
      });
      return;
    }

    try {
      await executeTrade({
        quoteId: quoteId as string,
        pin: data.pin,
      }).unwrap();
      refetchWallet();
      refetchTransactions();

      Toast.show({
        type: "success",
        text1: "Trade Successful",
        text2: `You have successfully ${type === "buy" ? "bought" : type === "sell" ? "sold" : "swapped"} assets.`,
      });

      router.dismissTo("/(tab)/wallet");
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({ type: "error", text1: error.error, text2: error.message });
    }
  };

  return (
    <AppScreenView
      header={<AppHeader onlyShowBackButton />}
      hasSafeArea={false}
      padding={{ horizontal: 20 }}
    >
      <SectionHeader
        title="Confirm Trade"
        subtitle="Enter your transaction PIN to execute this quote."
      />

      <View style={styles.container}>
        <View style={styles.quoteCard}>
          <View style={styles.row}>
            <AppText color={Colors.disabled}>You Pay</AppText>
            <AppText variant="medium">
              {fromAmount} {fromAsset}
            </AppText>
          </View>
          <View style={styles.row}>
            <AppText color={Colors.disabled}>You Receive</AppText>
            <AppText variant="medium" color={Colors.success}>
              {toAmount} {toAsset}
            </AppText>
          </View>
          <View style={styles.row}>
            <AppText color={Colors.disabled}>Rate</AppText>
            <AppText variant="medium">
              1 {fromAsset} = {rate} {toAsset}
            </AppText>
          </View>
        </View>

        <View style={styles.timerContainer}>
          <AppText color={timeLeft < 10 ? Colors.error : Colors.onBackground}>
            {timeLeft === 0
              ? `Quote expired`
              : `Quote expires in: ${timeLeft}s`}
          </AppText>
        </View>

        <View style={{ gap: 16, marginTop: 32 }}>
          <AppOtpInput
            numberOfDigits={4}
            onTextChange={(text) => {
              setValue("pin", text);
            }}
            label="Transaction PIN"
          />
        </View>

        <View style={{ marginTop: "auto", paddingBottom: 20 }}>
          <AppButton
            loading={isExecuting}
            disabled={timeLeft === 0 || isExecuting}
            onPress={handleSubmit(handleConfirm)}
          >
            Confirm {type === "buy" ? "Buy" : type === "sell" ? "Sell" : "Swap"}
          </AppButton>
          {timeLeft === 0 && (
            <AppText
              color={Colors.error}
              style={{ textAlign: "center", marginTop: 8 }}
            >
              Quote has expired. Please go back and generate a new one.
            </AppText>
          )}
        </View>
      </View>
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 24,
  },
  quoteCard: {
    backgroundColor: Colors.background,
    borderRadius: 20,
    padding: 20,
    paddingVertical: 28,
    borderWidth: 1,
    borderColor: Colors.hairlineBorder,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timerContainer: {
    alignItems: "center",
    marginTop: 24,
  },
});
