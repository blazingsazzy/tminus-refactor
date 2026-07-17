import { Colors } from "@shared/theme/colors";
import { Property1CameraSvg, Property1CopySvg } from "@shared/components/icons";
import { AppButton } from "@shared/components/app-button";
import { AppText } from "@shared/components/app-text";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import QRCodeStyled from "react-native-qrcode-styled";
import * as Clipboard from "expo-clipboard";
import { useGetWalletQuery } from "@features/wallet/api/walletApi";

export default function WalletView({
  setView,
}: {
  setView: React.Dispatch<React.SetStateAction<"wallet" | "qrcode">>;
}) {
  const [viewIndex, setViewIndex] = useState<number>(0);
  const { data } = useGetWalletQuery();

  const walletData = data?.data;

  const addresses = walletData?.wallet.depositAddresses ?? [];
  console.log(addresses);

  const address = addresses[viewIndex];

  const onCopy = () => {
    Clipboard.setStringAsync(address.address);
  };

  return (
    <View>
      <View>
        <LinearGradient
          colors={["#5ED5A80D", "#1B232A00"]}
          start={{ x: 0, y: 1 }}
          end={{ x: 0, y: 0 }}
          style={styles.gradient}
        >
          <View style={styles.currencyTabContainer}>
            {addresses.map((addr, i) => (
              <AppText
                onPress={() => setViewIndex(i)}
                color={i === viewIndex ? Colors.primary : Colors.disabled}
                variant={i === viewIndex ? "bold" : "regular"}
                key={addr.assetSymbol}
              >
                {addr.assetSymbol.toUpperCase()}
              </AppText>
            ))}
          </View>
          <AppText color={Colors.onSecondary} variant="bold" size={28}>
            {address?.assetSymbol.toUpperCase()} {20000}
          </AppText>
        </LinearGradient>
      </View>
      <View style={styles.body}>
        <AppText variant="bold" size={18} color={Colors.onSecondary}>
          My QR Code
        </AppText>
        <View style={styles.qrcodeContainer}>
          <QRCodeStyled
            data={address?.qrPayload}
            style={styles.qrcode}
            size={200}
          />
        </View>
        <AppText>ADDRESS</AppText>
        <View style={styles.addressContainer}>
          <AppText numberOfLines={1} style={{ flex: 1, paddingVertical: 8 }}>
            {address?.address}
          </AppText>
          <View style={styles.copyContainer}>
            <TouchableOpacity onPress={onCopy}>
              <Property1CopySvg />
            </TouchableOpacity>
          </View>
        </View>
        <AppText style={{ textAlign: "center" }}>
          Duis aute irure dolor in reprehenderit in voluptate velit esse cillum
          dolore
        </AppText>
        <AppButton
          style={{ flex: 0, alignSelf: "stretch" }}
          variant="outline"
          icon={Property1CameraSvg}
          onPress={() => {
            setView("qrcode");
          }}
        >
          Scan QR code
        </AppButton>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  currencyTabContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  body: {
    padding: 20,
    alignItems: "center",
    gap: 20,
  },
  qrcodeContainer: {
    padding: 25,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.onSecondary,
  },
  qrcode: {},
  gradient: {
    marginTop: 34,
    paddingBottom: 36,
    alignItems: "center",
    gap: 24,
  },
  addressContainer: {
    flexDirection: "row",
    alignSelf: "stretch",
    alignItems: "center",
    backgroundColor: Colors.background,
    paddingLeft: 12,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  copyContainer: {
    flex: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.onSecondary,
    paddingHorizontal: 11,
    height: "100%",
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
});
