import { AppHeader } from "@shared/components/app-header";
import AppAvatar from "@shared/components/app-avatar";
import {
  Property1SearchProperty2TiconSvg,
  Property1ScanProperty2TiconSvg,
  Property1NotifProperty2TiconSvg,
  Property1StarProperty2TiconSvg,
} from "@shared/components/icons";
import { View, Pressable, TouchableOpacity } from "react-native";
import { useAppSelector } from "@core/store/hooks";
import { router } from "expo-router";
import { AppText } from "./app-text";
import { Colors } from "@shared/theme/colors";
import { useAddToWatchlistMutation } from "@features/settings/api/userApi";
import { formatErrorMessage } from "@shared/utils/helpers";
import Toast from "react-native-toast-message";

export default function TabHeader({
  isTradeView,
  symbol,
}: {
  isTradeView?: boolean;
  symbol?: string;
}) {
  const user = useAppSelector((state) => state.session.user);
  const [addToWatchList] = useAddToWatchlistMutation();
  return (
    <View>
      <AppHeader
        leading={
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <AppAvatar
              radius={18}
              borderWidth={0}
              src={user?.avatarUrl}
              onClick={() => {
                router.push("/home/menu");
              }}
            />
            {user?.kycStatus !== "approved" && (
              <TouchableOpacity
                onPress={() => {
                  router.push("/(auth)/(kyc)/info");
                }}
                style={{
                  borderWidth: 1,
                  borderRadius: 20,
                  padding: 6,
                  borderColor: Colors.primary,
                }}
              >
                <AppText color={Colors.primary} size={10}>
                  Complete KYC
                </AppText>
              </TouchableOpacity>
            )}
          </View>
        }
        actions={
          isTradeView ? (
            <Pressable
              onPress={async () => {
                if (!symbol) return;
                try {
                  await addToWatchList(symbol!).unwrap();
                  Toast.show({
                    type: "success",
                    text1: "Added to watchlist",
                    text2: symbol,
                  });
                } catch (e) {
                  const error = formatErrorMessage(e);
                  Toast.show({
                    type: "error",
                    text1: "Unable to add to watchlist",
                    text2: error.message,
                  });
                }
              }}
            >
              <Property1StarProperty2TiconSvg />
            </Pressable>
          ) : (
            <View style={{ flexDirection: "row" }}>
              <Pressable>
                <Property1SearchProperty2TiconSvg />
              </Pressable>
              <Pressable
                onPress={() => {
                  router.replace("/wallet/qrcode");
                }}
              >
                <Property1ScanProperty2TiconSvg />
              </Pressable>
              <Pressable
                onPress={() => {
                  router.push("/(tab)/home/notification");
                }}
              >
                <Property1NotifProperty2TiconSvg />
              </Pressable>
            </View>
          )
        }
      />
    </View>
  );
}
