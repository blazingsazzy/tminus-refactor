import { StyleSheet, TouchableOpacity, View } from "react-native";
import { EssentialsArrowSvg } from "@shared/components/icons";
import { AppText } from "./app-text";
import { Colors } from "@shared/theme/colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";

type AppHeaderProps = {
  onlyShowBackButton?: boolean;
  leading?: React.ReactNode;
  showTitle?: boolean;
  actions?: React.ReactNode;
  title?: string;
  transparent?: boolean;
  onBackPress?: () => void;
};

export function AppHeader({ ...props }: AppHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        props.onlyShowBackButton ? null : styles.shadow,
        props.transparent && styles.transparent,
        { paddingTop: insets.top },
      ]}
    >
      {props.onlyShowBackButton && (
        <TouchableOpacity onPress={() => props.onBackPress ? props.onBackPress() : router.back()}>
          <EssentialsArrowSvg style={styles.backIcon} width={44} height={44} />
        </TouchableOpacity>
      )}
      {props.title && props.showTitle && (
        <AppText variant="bold" size={18}>
          {props.title}
        </AppText>
      )}
      <View style={styles.content}>
        {props.leading}
        <View style={styles.actionContainer}>{props.actions}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,
    backgroundColor: Colors.surface,
    flexDirection: "row",
    alignItems: "center",
      zIndex: 100,
  },
  shadow: {
    shadowColor: "#161C22",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 12,
  },
  backIcon: {
    transform: [{ rotate: "180deg" }],
  },
  content: {
    padding: 12,
    paddingRight: 4,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  actionContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: 'center'
  },
  transparent: {
    backgroundColor: "transparent",
    shadowColor: "transparent",
    elevation: 0,
  },
});
