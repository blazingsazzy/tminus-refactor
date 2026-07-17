import { EssentialsMoreVertSvg, Property1CopySvg } from "@shared/components/icons";
import { AppScreenView } from "@shared/components/app-view";
import { router } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import {  useAppSelector } from "@core/store/hooks";
import { AppHeader } from "@shared/components/app-header";
import AppAvatar from "@shared/components/app-avatar";
import { Colors } from "@shared/theme/colors";
import { AppText } from "@shared/components/app-text";
import { LinearGradient } from "expo-linear-gradient";
import * as Clipboard from "expo-clipboard";

export default function Menu() {
  const user = useAppSelector((state) => state.session.user);

  const onCopy = () => {
    Clipboard.setStringAsync(user?.id ?? "");
  };

  const onEditProfile = () => {
    router.push("/profile-edit");
  };

  return (
    <AppScreenView
      padding={{ horizontal: 20 }}
      header={
        <LinearGradient
          colors={["#1B232A00", "#5ED5A810"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.gradient}
        >
          <AppHeader
            transparent
            onlyShowBackButton
            showTitle
            title="Menu"
            actions={
              <TouchableOpacity>
                <EssentialsMoreVertSvg height={16} width={16} />
              </TouchableOpacity>
            }
          />
          <View
            style={{
              flexDirection: "row",
              gap: 11,
              paddingHorizontal: 16,
            }}
          >
            <AppAvatar
              src={user?.avatarUrl}
              onClick={() => {
                router.push("/profile");
              }}
              position={{
                right: 2,
                bottom: 0,
              }}
              radius={22}
              child={<View style={[styles.indicator]} />}
            />
            <View style={{ gap: 4 }}>
              <AppText variant="bold" size={18} color={Colors.onSecondary}>
                {user?.fullName}
              </AppText>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <AppText size={14} color={Colors.outlined}>
                  ID: {user?.id}
                </AppText>
                <TouchableOpacity onPress={onCopy}>
                  <Property1CopySvg width={10} height={13} />
                </TouchableOpacity>
              </View>
            </View>
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={onEditProfile}
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 16,
                  shadowColor: "#5ED5A8",
                  shadowOffset: { width: 0, height: 12 },
                  shadowOpacity: 0.16,
                  shadowRadius: 15,
                  elevation: 12,
                  paddingHorizontal: 18,
                  paddingVertical: 8,
                  backgroundColor: Colors.primary,
                }}
              >
                <AppText color={Colors.onPrimary}>Edit Profile</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      }
    ></AppScreenView>
  );
}

const styles = StyleSheet.create({
  indicator: {
    height: 8,
    width: 8,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: Colors.onSecondary,
    backgroundColor: Colors.success,
  },
  online: {
    backgroundColor: "#4AA8FF",
  },
  gradient: {
    paddingBottom: 24,
    width: "100%",
    gap: 40,
  },
});
