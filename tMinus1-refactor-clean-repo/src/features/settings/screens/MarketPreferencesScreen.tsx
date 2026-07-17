import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { SectionHeader } from "../components/SectionHeader";
import { SectionTile } from "../components/SectionTile";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { EssentialsArrowSvg } from "@shared/components/icons";
import { useGetPriceAlertsQuery, useRemoveFromWatchlistMutation, useGetWatchlistQuery } from "@features/settings/api/userApi";
import { useAppDispatch, useAppSelector } from "@core/store/hooks";
import { setUser } from "@core/store/slices/sessionSlice";
import { router } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, ScrollView, View, ActivityIndicator } from "react-native";
import Toast from "react-native-toast-message";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Image } from "expo-image";
import { SvgUri } from "react-native-svg";
import { getAssetIconUrl } from "@shared/utils/utils";

export default function MarketPreferences() {
  const user = useAppSelector((state) => state.session.user);
  const { data: priceAlertsData } = useGetPriceAlertsQuery();
  const { data: watchlistData } = useGetWatchlistQuery();
  const [removeFromWatchlist, { isLoading: isRemoving }] = useRemoveFromWatchlistMutation();
  const dispatch = useAppDispatch();
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);

  const watchlist = user?.watchlist ?? [];
  const activeAlertsCount = priceAlertsData?.data.filter((alert) => alert.isActive).length ?? 0;

  const handleRemoveFromWatchlist = async (symbol: string) => {
    try {
      const response = await removeFromWatchlist(symbol).unwrap();

      if (user) {
        dispatch(
          setUser({
            ...user,
            watchlist: response.data,
          }),
        );
      }

      Toast.show({
        type: "success",
        text1: "Watchlist Updated",
        text2: `${symbol} removed from watchlist.`,
      });
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({ type: "error", text1: error.error, text2: error.message });
    }
  };

  return (
    <AppScreenView
      header={<AppHeader onlyShowBackButton />}
      hasSafeArea={false}
      padding={{ horizontal: 20 }}
    >
      <SectionHeader
        title="Market Preferences"
        subtitle="Manage watchlist preferences and price alert triggers."
      />
      <View style={{ gap: 8, paddingTop: 20 }}>
        <SectionTile
          title="Price Alerts"
          subtitle={`${activeAlertsCount} active alerts`}
          onPress={() => router.push("/settings/price-alerts")}
          surfix={<EssentialsArrowSvg />}
        />
        <SectionTile
          title="Watchlist"
          subtitle={
            watchlist.length === 0
              ? "No watchlist items"
              : watchlist.join(",  ")
          }
          onPress={() => setIsWatchlistOpen(true)}
          surfix={<EssentialsArrowSvg />}
        />
      </View>

      {/* Watchlist Dropdown */}
      <Modal
        visible={isWatchlistOpen}
        transparent
        animationType="slide"
        onRequestClose={() => !isRemoving && setIsWatchlistOpen(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => !isRemoving && setIsWatchlistOpen(false)}
        >
          <View style={styles.bottomSheetContainer}>
            <View style={styles.dragHandle} />
            <AppText style={styles.sheetTitle} size={20} variant="bold">
              Watchlist Assets
            </AppText>
            {watchlist.length === 0 ? (
              <View style={styles.emptyContainer}>
                <AppText size={16} color={Colors.onSurface}>No watchlist items</AppText>
              </View>
            ) : (
              <ScrollView contentContainerStyle={styles.scrollContainer}>
                {watchlist.map((symbol) => {
                  return (
                    <View key={symbol} style={styles.watchlistOption}>
                      <View style={styles.optionLeft}>
                        <View style={styles.watchlistBadge}>
                          <SvgUri uri={getAssetIconUrl(symbol)} />
                        </View>
                        <AppText
                          color={Colors.onBackground}
                          variant="bold"
                          size={16}
                          style={{ marginLeft: 12 }}
                        >
                          {symbol}
                        </AppText>
                      </View>
                      <Pressable
                        disabled={isRemoving}
                        onPress={() => handleRemoveFromWatchlist(symbol)}
                        style={styles.deleteIconButton}
                      >
                        <ActivityIndicator color={Colors.error} size="small" animating={isRemoving} style={isRemoving ? styles.loadingIndicator : { display: "none" }} />
                        {!isRemoving && <FontAwesome name="trash-o" size={20} color={Colors.error} />}
                      </Pressable>
                    </View>
                  );
                })}
              </ScrollView>
            )}
            {isRemoving && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color={Colors.primary} size="large" />
              </View>
            )}
          </View>
        </Pressable>
      </Modal>
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  bottomSheetContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: "80%",
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.disabled,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    color: Colors.onBackground,
    marginBottom: 20,
    textAlign: "center",
  },
  scrollContainer: {
    gap: 12,
  },
  watchlistOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairlineBorder,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  watchlistBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  deleteIconButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: Colors.withOp(Colors.error, 0.1),
    justifyContent: "center",
    alignItems: "center",
  },
  loadingIndicator: {
    width: 20,
    height: 20,
  },
  logoImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(27, 35, 42, 0.7)",
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
});
