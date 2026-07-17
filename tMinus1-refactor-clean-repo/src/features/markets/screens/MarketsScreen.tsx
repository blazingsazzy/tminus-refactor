import { Colors } from "@shared/theme/colors";
import AssetCard from "../components/AssetCard";
import { Property1SearchProperty2TiconSvg } from "@shared/components/icons";
import { AssetListSkeleton } from "@shared/components/app-shimmer";
import { AppSeparatedView } from "@shared/components/app-separated-view";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import TabHeader from "@shared/components/tab-header";
import { useGetAssetsQuery } from "@features/markets/api/marketApi";
import { useState } from "react";
import { StyleSheet, View, TextInput } from "react-native";
import { AppRefreshControl } from "@shared/components/app-refresh-control";

export default function Markets() {
  const { data, isLoading, refetch, isFetching } = useGetAssetsQuery({});
  const [searchQuery, setSearchQuery] = useState("");

  const filteredData = data?.data.filter((asset) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      asset.name.toLowerCase().includes(query) ||
      asset.symbol.toLowerCase().includes(query)
    );
  });

  return (
    <AppScreenView
      hasScroll
      hasSafeArea={false}
      header={<TabHeader />}
      padding={{ horizontal: 20, top: 20, bottom: 80 }}
      refreshControl={
        <AppRefreshControl refreshing={isFetching} onRefresh={refetch} />
      }
    >
      <View style={styles.searchContainer}>
        <Property1SearchProperty2TiconSvg color={Colors.outlined} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search coin..."
          placeholderTextColor={Colors.disabled}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {isLoading ? (
        <View style={{ marginTop: 20 }}>
          <AssetListSkeleton />
        </View>
      ) : (
        <View style={styles.container}>
          <AppSeparatedView>
            {filteredData?.map((e, i) => (
              <AssetCard key={i} asset={e} />
            ))}
          </AppSeparatedView>

          {filteredData?.length === 0 && (
            <View style={styles.emptyContainer}>
              <AppText color={Colors.outlined}>No assets found matching &quot;{searchQuery}&quot;</AppText>
            </View>
          )}
        </View>
      )}
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: Colors.onBackground,
    fontFamily: "NeueMontreal-Regular",
    fontSize: 15,
    height: "100%",
  },
  emptyContainer: {
    padding: 32,
    alignItems: "center",
  },
  addButton: {
    marginTop: 20,
    alignSelf: "stretch",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#3E474F80",
  },
});
