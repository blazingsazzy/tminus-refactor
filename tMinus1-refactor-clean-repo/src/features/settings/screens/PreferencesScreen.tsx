import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { SectionHeader } from "../components/SectionHeader";
import { SectionTile } from "../components/SectionTile";
import { AppHeader } from "@shared/components/app-header";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { EssentialsArrowSvg } from "@shared/components/icons";
import { useUpdateSettingsMutation } from "@features/settings/api/userApi";
import { useAppDispatch, useAppSelector } from "@core/store/hooks";
import { setUser } from "@core/store/slices/sessionSlice";
import { setTheme } from "@core/store/slices/themeSlice";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, ScrollView, View, ActivityIndicator } from "react-native";
import Toast from "react-native-toast-message";
import { AntDesign } from "@expo/vector-icons";

const CURRENCIES = [
  { code: "USD", name: "United States Dollar", symbol: "$" },
  { code: "NGN", name: "Nigerian Naira", symbol: "₦" },
];

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
];

const THEMES = [
  { code: "system", name: "System", icon: "setting" },
  { code: "light", name: "Light", icon: "sun" },
  { code: "dark", name: "Dark", icon: "moon" },
];

export default function Preferences() {
  const user = useAppSelector((state) => state.session.user);
  const [updateSettings, { isLoading: isUpdating }] = useUpdateSettingsMutation();
  const dispatch = useAppDispatch();

  const [activeModal, setActiveModal] = useState<"currency" | "language" | "theme" | null>(null);

  const currentCurrency = user?.settings?.fiatCurrency ?? "USD";
  const currentLanguage = user?.settings?.language ?? "en";
  const currentTheme = user?.settings?.theme ?? "system";

  const getLanguageName = (code: string) => {
    return LANGUAGES.find((lang) => lang.code === code)?.name ?? "English";
  };

  const getThemeName = (code: string) => {
    return THEMES.find((theme) => theme.code === code)?.name ?? "System";
  };

  const handlePreferenceChange = async (key: "fiatCurrency" | "language" | "theme", value: string) => {
    try {
      await updateSettings({
        [key]: value,
      }).unwrap();

      if (user) {
        dispatch(
          setUser({
            ...user,
            settings: {
              ...user.settings,
              [key]: value,
            },
          }),
        );
      }

      if (key === "theme" && (value === "light" || value === "dark")) {
        dispatch(setTheme(value));
      }

      const readableKey = key === "fiatCurrency" ? "Fiat currency" : key === "language" ? "Language" : "Theme";
      Toast.show({
        type: "success",
        text1: "Preference Updated",
        text2: `${readableKey} updated successfully.`,
      });
      setActiveModal(null);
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
        title="Preferences"
        subtitle="Manage fiat currency display, app language, and visual theme."
      />
      <View style={{ gap: 8, paddingTop: 20 }}>
        <SectionTile
          title="Fiat Currency"
          subtitle={currentCurrency}
          onPress={() => setActiveModal("currency")}
          surfix={<EssentialsArrowSvg />}
        />
        <SectionTile
          title="Language"
          subtitle={getLanguageName(currentLanguage)}
          onPress={() => setActiveModal("language")}
          surfix={<EssentialsArrowSvg />}
        />
        <SectionTile
          title="Theme"
          subtitle={getThemeName(currentTheme)}
          onPress={() => setActiveModal("theme")}
          surfix={<EssentialsArrowSvg />}
        />
      </View>

      {/* Fiat Currency Modal */}
      <Modal
        visible={activeModal === "currency"}
        transparent
        animationType="slide"
        onRequestClose={() => !isUpdating && setActiveModal(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => !isUpdating && setActiveModal(null)}
        >
          <View style={styles.bottomSheetContainer}>
            <View style={styles.dragHandle} />
            <AppText style={styles.sheetTitle} size={20} variant="bold">
              Select Fiat Currency
            </AppText>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
              {CURRENCIES.map((currency) => {
                const isSelected = currentCurrency === currency.code;
                return (
                  <Pressable
                    key={currency.code}
                    disabled={isUpdating}
                    onPress={() => handlePreferenceChange("fiatCurrency", currency.code)}
                    style={[
                      styles.optionItem,
                      isSelected && styles.selectedOption,
                    ]}
                  >
                    <View style={styles.optionLeft}>
                      <View style={[styles.symbolBadge, isSelected && styles.selectedSymbolBadge]}>
                        <AppText
                          color={isSelected ? Colors.onPrimary : Colors.onSurface}
                          variant="medium"
                          size={16}
                        >
                          {currency.symbol}
                        </AppText>
                      </View>
                      <View style={{ marginLeft: 12 }}>
                        <AppText
                          color={isSelected ? Colors.primary : Colors.onBackground}
                          variant={isSelected ? "bold" : "regular"}
                          size={16}
                        >
                          {currency.code}
                        </AppText>
                        <AppText color={Colors.onSurface} size={13}>
                          {currency.name}
                        </AppText>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
            {isUpdating && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color={Colors.primary} size="large" />
              </View>
            )}
          </View>
        </Pressable>
      </Modal>

      {/* Language Modal */}
      <Modal
        visible={activeModal === "language"}
        transparent
        animationType="slide"
        onRequestClose={() => !isUpdating && setActiveModal(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => !isUpdating && setActiveModal(null)}
        >
          <View style={styles.bottomSheetContainer}>
            <View style={styles.dragHandle} />
            <AppText style={styles.sheetTitle} size={20} variant="bold">
              Select Language
            </AppText>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
              {LANGUAGES.map((lang) => {
                const isSelected = currentLanguage === lang.code;
                return (
                  <Pressable
                    key={lang.code}
                    disabled={isUpdating}
                    onPress={() => handlePreferenceChange("language", lang.code)}
                    style={[
                      styles.optionItem,
                      isSelected && styles.selectedOption,
                    ]}
                  >
                    <View style={styles.optionLeft}>
                      <View style={[styles.symbolBadge, isSelected && styles.selectedSymbolBadge]}>
                        <AppText
                          color={isSelected ? Colors.onPrimary : Colors.onSurface}
                          variant="bold"
                          size={14}
                        >
                          {lang.code.toUpperCase()}
                        </AppText>
                      </View>
                      <AppText
                        color={isSelected ? Colors.primary : Colors.onBackground}
                        variant={isSelected ? "bold" : "regular"}
                        size={16}
                        style={{ marginLeft: 12 }}
                      >
                        {lang.name}
                      </AppText>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
            {isUpdating && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color={Colors.primary} size="large" />
              </View>
            )}
          </View>
        </Pressable>
      </Modal>

      {/* Visual Theme Modal */}
      <Modal
        visible={activeModal === "theme"}
        transparent
        animationType="slide"
        onRequestClose={() => !isUpdating && setActiveModal(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => !isUpdating && setActiveModal(null)}
        >
          <View style={styles.bottomSheetContainer}>
            <View style={styles.dragHandle} />
            <AppText style={styles.sheetTitle} size={20} variant="bold">
              Select theme
            </AppText>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
              {THEMES.map((themeOption) => {
                const isSelected = currentTheme === themeOption.code;
                return (
                  <Pressable
                    key={themeOption.code}
                    disabled={isUpdating}
                    onPress={() => handlePreferenceChange("theme", themeOption.code)}
                    style={[
                      styles.optionItem,
                      isSelected && styles.selectedOption,
                    ]}
                  >
                    <View style={styles.optionLeft}>
                      <View style={[styles.symbolBadge, isSelected && styles.selectedSymbolBadge]}>
                        <AntDesign
                          name={themeOption.icon as any}
                          color={isSelected ? Colors.onPrimary : Colors.onSurface}
                          size={20} />
                      </View>
                      <AppText
                        color={isSelected ? Colors.primary : Colors.onBackground}
                        variant={isSelected ? "bold" : "regular"}
                        size={16}
                        style={{ marginLeft: 12 }}
                      >
                        {themeOption.name}
                      </AppText>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
            {isUpdating && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color={Colors.primary} size="large" />
              </View>
            )}
          </View>
        </Pressable>
      </Modal>
    </AppScreenView >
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
  optionItem: {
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
  selectedOption: {
    borderColor: Colors.primary,
    backgroundColor: Colors.withOp(Colors.primary, 0.05),
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  symbolBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedSymbolBadge: {
    backgroundColor: Colors.primary,
  },
  checkmark: {
    marginRight: 4,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(27, 35, 42, 0.7)",
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
});
