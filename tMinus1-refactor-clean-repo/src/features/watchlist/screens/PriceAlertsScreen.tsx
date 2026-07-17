import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { PriceAlertRequest, PriceAlert } from "@shared/types";
import { SectionHeader, PriceAlertItem } from "@features/settings";
import { EssentialsCloseSvg } from "@shared/components/icons";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { AppDropdown } from "@shared/components/app-dropdown";
import { AppTextInput } from "@shared/components/app-text-input";
import { useGetAssetsQuery } from "@features/markets/api/marketApi";
import {
  useCreatePriceAlertMutation,
  useDeletePriceAlertByIdMutation,
  useGetPriceAlertsQuery,
  useUpdatePriceAlertByIdMutation,
} from "@features/settings/api/userApi";
import { useState } from "react";
import { useAppSelector } from "@core/store/hooks";
import { getCurrencySymbol } from "@shared/utils/utils";
import { useForm } from "react-hook-form";
import {
  Modal,
  Pressable,
  View,
  StyleSheet,
  FlatList,
} from "react-native";
import Toast from "react-native-toast-message";
import { AppCircularLoader } from "@shared/components/app-loader";

export default function PriceAlerts() {
  const {
    data: alertsData,
    refetch,
    isLoading: loadingAlerts,
  } = useGetPriceAlertsQuery();
  const { data: assetsData } = useGetAssetsQuery();
  const [createAlert, { isLoading: isCreating }] =
    useCreatePriceAlertMutation();
  const [deleteAlert] = useDeletePriceAlertByIdMutation();
  const [updateAlert] = useUpdatePriceAlertByIdMutation();

  const data = alertsData?.data ?? [];

  const user = useAppSelector((state) => state.session.user);
  const currencySymbol = getCurrencySymbol(user?.settings?.fiatCurrency);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const { control, handleSubmit, reset } = useForm<PriceAlertRequest>({
    defaultValues: {
      assetSymbol: "",
      direction: "above",
      targetPriceUsd: undefined,
    },
  });

  const handleCreate = async (data: PriceAlertRequest) => {
    try {
      if (!data.assetSymbol || !data.targetPriceUsd) {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Please fill all fields",
        });
        return;
      }
      await createAlert({
        ...data,
        targetPriceUsd: Number(data.targetPriceUsd),
      }).unwrap();
      Toast.show({
        type: "success",
        text1: "Alert Created",
        text2: `Alert for ${data.assetSymbol} ${data.direction} ${currencySymbol}${data.targetPriceUsd}`,
      });
      setShowCreateModal(false);
      reset();
      refetch();
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({ type: "error", text1: error.error, text2: error.message });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAlert(id).unwrap();
      Toast.show({
        type: "success",
        text1: "Alert Deleted",
      });
      refetch();
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({ type: "error", text1: error.error, text2: error.message });
    }
  };

  const handleToggle = async (id: string, currentStatus: boolean) => {
    try {
      const alert = alertsData?.data.find((a) => a.id === id);
      if (!alert) return;

      await updateAlert({
        id,
        data: {
          assetSymbol: alert.assetSymbol,
          direction: alert.direction,
          targetPriceUsd: alert.targetPriceUsd,
          isActive: !currentStatus,
        },
      }).unwrap();
      refetch();
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({ type: "error", text1: error.error, text2: error.message });
    }
  };

  const assetOptions =
    assetsData?.data.map((asset) => ({
      label: `${asset.name} (${asset.symbol})`,
      value: asset.symbol,
    })) || [];

  const directionOptions = [
    { label: "Above", value: "above" },
    { label: "Below", value: "below" },
  ];

  return (
    <AppScreenView
      header={<AppHeader onlyShowBackButton />}
      hasSafeArea={false}
      useViewAsScrollView
      padding={{ horizontal: 20 }}
    >
      <SectionHeader
        title="Price Alerts"
        subtitle="Get notified when an asset hits your target price."
      />

      <FlatList
        style={{ flex: 1, marginTop: 20 }}
        data={data}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loadingAlerts ? (
            <AppCircularLoader />
          ) : (
            <AppText style={{ textAlign: "center", marginTop: 20 }}>
              <View style={{ alignItems: "center", marginTop: 40, flex: 1 }}>
                <AppText color={Colors.disabled}>
                  No active price alerts
                </AppText>
              </View>
            </AppText>
          )
        }
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PriceAlertItem
            key={item.id}
            alert={item as PriceAlert}
            onDelete={handleDelete}
            onToggle={handleToggle}
          />
        )}
      />

      <View style={{ paddingBottom: 20, flexDirection: "row" }}>
        <AppButton onPress={() => setShowCreateModal(true)}>
          Create New Alert
        </AppButton>
      </View>

      <Modal visible={showCreateModal} transparent animationType="slide">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowCreateModal(false)}
        >
          <Pressable
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <AppText variant="bold" size={20}>
                Create Alert
              </AppText>
              <Pressable onPress={() => setShowCreateModal(false)}>
                <EssentialsCloseSvg />
              </Pressable>
            </View>

            <View style={{ gap: 20, marginTop: 10 }}>
              <AppDropdown
                control={control as any}
                name="assetSymbol"
                label="Assets"
                placeholder="Choose an asset"
                options={assetOptions}
              />

              <AppDropdown
                control={control as any}
                name="direction"
                label="Direction"
                options={directionOptions}
              />

              <AppTextInput
                control={control as any}
                name="targetPriceUsd"
                label={`Target Price (${currencySymbol})`}
                placeholder="Enter price"
                keyboardType="decimal-pad"
              />
            </View>

            <View style={{ flexDirection: "row", marginTop: 10 }}>
              <AppButton
                loading={isCreating}
                onPress={handleSubmit(handleCreate)}
              >
                Set Alert
              </AppButton>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    marginTop: "auto",
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    gap: 20,
  },
});
