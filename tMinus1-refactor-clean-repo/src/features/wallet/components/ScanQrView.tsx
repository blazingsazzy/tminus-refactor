import { Colors } from "@shared/theme/colors";
import { EssentialsQrcodeSvg, Property1CameraSvg } from "@shared/components/icons";
import { AppButton } from "@shared/components/app-button";
import { AppText } from "@shared/components/app-text";
import { StyleSheet, View } from "react-native";

export default function QRCodeView({
  setView,
}: {
  setView: React.Dispatch<React.SetStateAction<"wallet" | "qrcode">>;
}) {
  return (
    <View style={styles.container}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <Property1CameraSvg />
        <AppText color={Colors.onSecondary} variant="bold" size={18}>
          Scan QR code
        </AppText>
      </View>
      <AppText color={Colors.outlined}>
        Scan the QR code and it automatically recognize it.
      </AppText>
      <View style={styles.cameraContainer}></View>
      <View style={{ width: "100%", gap: 20 }}>
        <AppButton icon={EssentialsQrcodeSvg} style={{ alignSelf: "stretch" }}>Show QR code</AppButton>
        <AppButton onPress={() => setView("wallet")} variant="secondary" style={{ alignSelf: "stretch" }}>
          Cancel
        </AppButton>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 24
  },
  cameraContainer: {
    flex: 1,
  },
});
