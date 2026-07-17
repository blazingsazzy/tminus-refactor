import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { TabView, SceneMap } from "react-native-tab-view";
import { SignInView, SignUpView } from "./AuthView";
import { useState } from "react";
import { AppText } from "@shared/components/app-text";
import { Colors } from "@shared/theme/colors";

const renderScene = SceneMap({
  signin: SignInView,
  signup: SignUpView,
});

const routes = [
  { key: "signin", title: "Sign In" },
  { key: "signup", title: "Sign Up" },
];

export const AuthTabView = () => {
  const layout = useWindowDimensions();
  const [index, setIndex] = useState(0);
  return (
    <View style={{ flex: 1, paddingTop: 10 }}>
      <TabView
        renderTabBar={({ navigationState, jumpTo }) => {
          return (
            <View>
              <View style={styles.tabBar}>
                {navigationState.routes.map((route, i) => (
                  <Pressable
                    onPress={() => jumpTo(route.key)}
                    key={route.key}
                    style={[
                      styles.tabItem,
                      i === index && styles.activeTabItem,
                    ]}
                  >
                    <AppText>{route.title}</AppText>
                  </Pressable>
                ))}
              </View>
            </View>
          );
        }}
        onIndexChange={setIndex}
        navigationState={{ index, routes }}
        renderScene={renderScene}
        initialLayout={{ width: layout.width }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    padding: 4,
    justifyContent: "space-around",
    backgroundColor: Colors.background,
    borderRadius: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 11,
    borderRadius: 12,
  },
  activeTabItem: {
    backgroundColor: Colors.surface,
  },
});
