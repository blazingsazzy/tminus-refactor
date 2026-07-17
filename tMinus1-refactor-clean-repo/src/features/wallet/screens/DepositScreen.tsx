import { Colors } from "@shared/theme/colors";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { Property1CopySvg } from "@shared/components/icons";
import { useGetDepositAddressQuery } from "@features/wallet/api/walletApi";
import * as Clipboard from "expo-clipboard";
import { Pressable, View, StyleSheet, ActivityIndicator } from "react-native";
import QRCodeStyled from "react-native-qrcode-styled";
import Toast from "react-native-toast-message";
import { SectionHeader } from "@features/settings";
import { AppButton } from "@shared/components/app-button";
import { router } from "expo-router";

export default function Deposit() {
  const { data, isLoading } = useGetDepositAddressQuery("USDT");
  const depositAddress = data?.data;

  const copyAddress = () => {
    if (!depositAddress?.address) return;
    Clipboard.setStringAsync(depositAddress.address);
    Toast.show({
      type: "success",
      text1: "Address Copied",
      text2: "USDT deposit address has been copied to clipboard.",
    });
  };

  return (
    <AppScreenView
      header={<AppHeader onlyShowBackButton />}
      hasSafeArea={false}
      hasScroll
      padding={{ horizontal: 20 }}
    >
      <SectionHeader
        title="Deposit USDT"
        subtitle="Copy the demo address or scan the QR code."
      />
      <View style={styles.container}>
        {isLoading ? (
          <ActivityIndicator color={Colors.primary} size="large" />
        ) : (
          <>
            <View style={styles.qrContainer}>
              <QRCodeStyled
                data={
                  depositAddress?.qrPayload || depositAddress?.address || ""
                }
                size={200}
                color={Colors.onSecondary}
                padding={16}
                pieceBorderRadius={4}
              />
            </View>
            <View style={{ gap: 12, marginTop: 24 }}>
              <View style={{ gap: 8 }}>
                <AppText color={Colors.outlined}>Network</AppText>
                <View style={styles.addressBox}>
                  <AppText style={{ flex: 1 }} numberOfLines={1}>
                    {depositAddress?.network || "Loading..."}
                  </AppText>
                </View>
              </View>
              <View style={{ gap: 8 }}>
                <AppText color={Colors.outlined}>Deposit Address</AppText>
                <View style={styles.addressBox}>
                  <AppText style={{ flex: 1 }} numberOfLines={1}>
                    {depositAddress?.address || "Loading..."}
                  </AppText>
                  <Pressable onPress={copyAddress}>
                    <Property1CopySvg />
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={styles.infoContainer}>
              <View style={styles.warningBox}>
                <AppText color={Colors.onSecondary} variant="bold" size={14}>
                  Important:
                </AppText>
                <AppText size={13} style={{ marginTop: 4 }} color="#C9A96C">
                  Only use the sandbox simulator in class. This address is not
                  real custody.
                </AppText>
              </View>
            </View>

            <View
              style={{ marginTop: "auto", paddingBottom: 20, paddingTop: 20 }}
            >
              <AppButton
                onPress={() => router.push("/(tab)/wallet/simulate-deposit")}
              >
                Simulate Deposit
              </AppButton>
            </View>
          </>
        )}
      </View>
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    paddingTop: 16,
  },
  qrContainer: {
    backgroundColor: Colors.surface,
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.hairlineBorder,
    alignSelf: "center",
  },
  infoContainer: {
    width: "100%",
    marginTop: 20,
  },
  warningBox: {
    backgroundColor: "#2B2416",
    borderRadius: 12,
    padding: 16,
  },
  addressBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  guideContainer: {
    marginTop: 40,
    gap: 16,
  },
  guideStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
});
