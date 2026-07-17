import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { AppText } from "./app-text";
import {
  TabsProperty1ActivityProperty2ActiveSvg,
  TabsProperty1ActivityProperty2DefaultSvg,
  TabsProperty1HomeProperty2ActiveSvg,
  TabsProperty1HomeProperty2DefaultSvg,
  TabsProperty1MarketProperty2ActiveSvg,
  TabsProperty1MarketProperty2DefaultSvg,
  TabsProperty1TradesProperty2ActiveSvg,
  TabsProperty1TradesProperty2DefaultSvg,
  TabsProperty1WalletProperty2ActiveSvg,
  TabsProperty1WalletProperty2DefaultSvg,
} from "@shared/components/icons";
import { ReactNode } from "react";
import { Colors } from "@shared/theme/colors";
import { toTitleCase } from "@shared/utils/utils";

export type AppBottomTabBarProps = BottomTabBarProps & {
  isLightBackground?: boolean;
};



export function TabIcon({
  name,
  active = false,
}: {
  name: string;
  active?: boolean;
}): ReactNode {
  const iconMap = {
    home: {
      activeIcon: TabsProperty1HomeProperty2ActiveSvg,
      inactiveIcon: TabsProperty1HomeProperty2DefaultSvg,
    },
    markets: {
      activeIcon: TabsProperty1MarketProperty2ActiveSvg,
      inactiveIcon: TabsProperty1MarketProperty2DefaultSvg,
    },
    trades: {
      activeIcon: TabsProperty1TradesProperty2ActiveSvg,
      inactiveIcon: TabsProperty1TradesProperty2DefaultSvg,
    },
    activity: {
      activeIcon: TabsProperty1ActivityProperty2ActiveSvg,
      inactiveIcon: TabsProperty1ActivityProperty2DefaultSvg,
    },
    wallet: {
      activeIcon: TabsProperty1WalletProperty2ActiveSvg,
      inactiveIcon: TabsProperty1WalletProperty2DefaultSvg,
    },
  };

  const icon = iconMap[name as keyof typeof iconMap];
  if (!icon) return <View />;

  const ActiveIcon = icon.activeIcon;
  const InactiveIcon = icon.inactiveIcon;

  return (
    <View>
      {active ? <ActiveIcon style={styles.itemIconActive} /> : <InactiveIcon />}
    </View>
  );
}

export function AppBottomTabBar({
  state,
  navigation,
  isLightBackground,
}: AppBottomTabBarProps) {
  return (
    <View
      style={
        isLightBackground
          ? { backgroundColor: Colors.onSecondary }
          : styles.tabContainer
      }
    >
      <View style={styles.container}>
        {state.routes
          .map((route, i) => {
            const isFocused = state.routes[state.index].name === route.name;
            return (
              <TouchableOpacity
                key={i}
                style={styles.item}
                onPress={() => {
                  const event = navigation.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  });

                  if (!isFocused && !event.defaultPrevented) {
                    navigation.navigate(route.name);
                  }
                }}
              >
                <TabIcon
                  name={route.name}
                  active={isFocused}
                />
                <AppText
                  size={12}
                  color={isFocused ? Colors.primary : Colors.outlined}
                  style={styles.itemText}
                >
                  {toTitleCase(route.name)}
                </AppText>
              </TouchableOpacity>
            );
          })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    backgroundColor: Colors.surface,
  },
  container: {
    backgroundColor: Colors.surface,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    marginHorizontal: 24,
    marginBottom: 24,
    paddingVertical: 12,
    paddingHorizontal: 17,
    shadowColor: "#161C22",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 25,
    elevation: 12,
  },
  item: {
    flex: 1,
    gap: 4,
    alignItems: "center",
  },
  itemIconActive: {
    shadowColor: "#5ED5A8",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  itemText: {
    textAlign: "center",
  },
});
