import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { SectionHeader } from "@features/settings";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { AppDropdown } from "@shared/components/app-dropdown";
import { AppTextInput } from "@shared/components/app-text-input";
import {
  useGetTransactionsQuery,
  useGetWalletQuery,
  useSimulateDepositMutation,
} from "@features/wallet/api/walletApi";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { View, StyleSheet, ScrollView } from "react-native";
import Toast from "react-native-toast-message";

export default function SimulateDeposit() {
  const [simulateDeposit, { isLoading }] = useSimulateDepositMutation();
  const { refetch } = useGetWalletQuery();
  const { refetch: refetchTransactions } = useGetTransactionsQuery({});

  const { control, handleSubmit, watch } = useForm({
    defaultValues: {
      asset: "USDT",
      amount: "1000",
      delay: "0",
    },
  });

  const amount = watch("amount");
  const asset = watch("asset");

  const handleSimulate = async (data: any) => {
    try {
      await simulateDeposit({
        amount: Number(data.amount),
      }).unwrap();

      Toast.show({
        type: "success",
        text1: "Deposit Successfully",
        text2: `A sandbox deposit of ${data.amount} ${data.asset} has been created.`,
      });
      refetch();
      refetchTransactions();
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
        title="Simulate Deposit"
        subtitle="Create a test deposit to your sandbox account."
      />

      <ScrollView
        style={{ flex: 1, marginTop: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 20 }}>
          <AppDropdown
            control={control as any}
            name="asset"
            label="Asset"
            options={[{ label: "USDT", value: "USDT" }]}
          />

          <AppTextInput
            control={control as any}
            name="amount"
            label="Amount"
            placeholder="Enter amount"
            keyboardType="decimal-pad"
          />

          <AppTextInput
            control={control as any}
            name="delay"
            label="Settlement delay (seconds)"
            placeholder="0"
            keyboardType="number-pad"
          />

          <View style={styles.previewCard}>
            <AppText variant="bold" color={Colors.onSecondary}>
              Deposit Preview
            </AppText>
            <AppText color={Colors.success} size={22} variant="bold">
              {amount || "0"} {asset}
            </AppText>
            <AppText size={12} color={Colors.outlined} style={{ marginTop: 4 }}>
              Status starts as pending, then completes automatically.
            </AppText>
          </View>
        </View>
      </ScrollView>

      <View style={{ paddingBottom: 20 }}>
        <AppButton loading={isLoading} onPress={handleSubmit(handleSimulate)}>
          Create Sandbox Deposit
        </AppButton>
      </View>
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  previewCard: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 20,
    marginTop: 12,
    gap: 8,
  },
});
