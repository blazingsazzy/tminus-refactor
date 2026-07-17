import { Colors } from "@shared/theme/colors";
import ProfileView from "../components/ProfileView";
import { SectionTile } from "../components/SectionTile";
import { EssentialsArrowSvg } from "@shared/components/icons";
import { AppText } from "@shared/components/app-text";
import { useAppDispatch, useAppSelector } from "@core/store/hooks";
import { logout } from "@core/store/slices/sessionSlice";
import { router } from "expo-router";
import { View } from "react-native";

export default function Profile() {
  const user = useAppSelector((state) => state.session.user);
  const dispatch = useAppDispatch();

  const logOut = () => {
    router.dismissTo("/(auth)");
    dispatch(logout());
  };

  return (
    <ProfileView title="Profile" user={user}>
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingTop: 20 }}>
          <SectionTile
            title="Security"
            subtitle="2FA, PIN, recovery codes"
            onPress={() => router.push("/settings/security")}
            surfix={<EssentialsArrowSvg />}
          />
          <SectionTile
            title="Market Preferences"
            subtitle="Watchlist & Price alerts"
            onPress={() => router.push("/settings/market-preferences")}
            surfix={<EssentialsArrowSvg />}
          />
          <SectionTile
            title="General Preferences"
            subtitle="Currency, language, and theme"
            onPress={() => router.push("/settings/preferences")}
            surfix={<EssentialsArrowSvg />}
          />
        </View>
        <AppText
          color={Colors.error}
          size={18}
          onPress={logOut}
          style={{ alignSelf: "center" }}
        >
          Logout
        </AppText>
      </View>
    </ProfileView>
  );
}
