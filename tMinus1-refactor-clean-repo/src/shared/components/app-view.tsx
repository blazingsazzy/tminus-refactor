import { Colors } from "@shared/theme/colors";
import { ReactNode } from "react";
import { ScrollView, StyleSheet, View, ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type AppViewPadding =
  | number
  | {
      top?: number;
      bottom?: number;
      left?: number;
      right?: number;
      horizontal?: number;
      vertical?: number;
    };

export type AppViewProps = ViewProps & {
  hasScroll?: boolean;
  hasSafeArea?: boolean;
  padding?: AppViewPadding;
  background?: string | (() => ReactNode);
  header?: ReactNode;
  useViewAsScrollView?: boolean;
  refreshControl?: React.ReactElement<any>;
};

export function AppScreenView({
  hasSafeArea = true,
  hasScroll = false,
  children,
  padding,
  style,
  background,
  header,
  useViewAsScrollView = false,
  refreshControl,
  ...rest
}: AppViewProps) {
  const ViewComponent = hasSafeArea ? SafeAreaView : View;

  function BackgroundComponent() {
    if (typeof background === "function") {
      return <View style={styles.backgroundComponent}>{background()}</View>;
    }

    return null;
  }

  return (
    <View
      style={{
        height: "100%",
      }}
    >
      {header}
      <ViewComponent
        style={[
          styles.base,
          typeof background === "string"
            ? { backgroundColor: background }
            : undefined,
          style,
        ]}
      >
        {!useViewAsScrollView ? (
          <ScrollView
            scrollEnabled={hasScroll}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            style={[styles.component, parsePadding(padding)]}
            contentContainerStyle={{ flexGrow: 1 }}
            refreshControl={refreshControl}
            {...rest}
          >
            <BackgroundComponent />
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.component, parsePadding(padding)]} {...rest}>
            <BackgroundComponent />
            {children}
          </View>
        )}
      </ViewComponent>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.surface,
    flex: 1,
  },
  component: {
    flex: 1,
  },
  backgroundComponent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});

const parsePadding = (padding?: AppViewPadding) => {
  if (!padding) return {};

  if (typeof padding === "number") {
    return { padding };
  }

  return {
    paddingTop: padding.top ?? padding.vertical,
    paddingBottom: padding.bottom ?? padding.vertical,
    paddingLeft: padding.left ?? padding.horizontal,
    paddingRight: padding.right ?? padding.horizontal,
  };
};
