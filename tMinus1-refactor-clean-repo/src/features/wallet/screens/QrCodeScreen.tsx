import WalletView from "../components/WalletView";
import QRCodeView from "../components/ScanQrView";
import { AppScreenView } from "@shared/components/app-view";
import TabHeader from "@shared/components/tab-header";
import { useState } from "react";
import { useLocalSearchParams } from "expo-router";

export default function QRCode() {
  const { view: defaultView } = useLocalSearchParams();

  const [view, setView] = useState<"wallet" | "qrcode">(
    (defaultView as "wallet" | "qrcode") ?? "wallet",
  );

  return (
    <AppScreenView hasSafeArea={false} hasScroll header={<TabHeader />}>
      {view === "wallet" && <WalletView setView={setView} />}
      {view === "qrcode" && <QRCodeView setView={setView} />}
    </AppScreenView>
  );
}
