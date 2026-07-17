import { formatErrorMessage } from "@shared/utils/helpers";
import { UpdatePinSchema } from "@shared/types";
import { SectionHeader } from "../components/SectionHeader";
import { AppButton } from "@shared/components/app-button";
import { AppHeader } from "@shared/components/app-header";
import { AppTextInput } from "@shared/components/app-text-input";
import { AppScreenView } from "@shared/components/app-view";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdatePinMutation } from "@features/settings/api/userApi";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import Toast from "react-native-toast-message";

export default function Pin() {
  const [updatePin, { isLoading }] = useUpdatePinMutation();

  const { control, handleSubmit } = useForm({
    resolver: zodResolver(UpdatePinSchema),
    defaultValues: {
      currentPin: "",
      newPin: "",
      confirmPin: "",
    },
  });

  const handleUpdatePin = async (data: any) => {
    try {
      await updatePin({
        currentPin: data.currentPin,
        newPin: data.newPin,
      }).unwrap();
      Toast.show({
        type: "success",
        text1: "PIN Updated",
        text2: "Your transaction PIN has been successfully updated.",
      });
      router.back();
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({
        type: "error",
        text1: error.error,
        text2: error.message,
      });
    }
  };

  return (
    <AppScreenView
      header={<AppHeader onlyShowBackButton />}
      hasSafeArea={false}
      padding={{ horizontal: 20 }}
    >
      <SectionHeader
        title="Transaction PIN"
        subtitle="Update the PIN used for trade and withdrawal confirmations."
      />
      <View style={{ gap: 16, paddingTop: 28, paddingBottom: 40 }}>
        <AppTextInput
          name="currentPin"
          control={control as any}
          label="Current pin"
          placeholder="Enter current 4-digit PIN"
          keyboardType="number-pad"
          maxLength={4}
          type="password"
        />
        <AppTextInput
          name="newPin"
          control={control as any}
          label="New pin"
          placeholder="Enter new 4-digit PIN"
          keyboardType="number-pad"
          maxLength={4}
          type="password"
        />
        <AppTextInput
          name="confirmPin"
          control={control as any}
          label="Confirm pin"
          placeholder="Confirm new 4-digit PIN"
          keyboardType="number-pad"
          maxLength={4}
          type="password"
        />
      </View>
      <View>
        <AppButton
          onPress={handleSubmit(handleUpdatePin)}
          loading={isLoading}
          disabled={isLoading}
        >
          Update PIN
        </AppButton>
      </View>
    </AppScreenView>
  );
}
