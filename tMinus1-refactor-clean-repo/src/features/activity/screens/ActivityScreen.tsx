import { Colors } from "@shared/theme/colors";
import { UserActivityCard } from "../components/UserActivityCard";
import { AppSeparatedView } from "@shared/components/app-separated-view";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import TabHeader from "@shared/components/tab-header";
import { useGetTransactionsQuery } from "@features/wallet/api/walletApi";
import { useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { TransactionType } from "@shared/types";
import { SectionHeader } from "@features/settings";
import { AppRefreshControl } from "@shared/components/app-refresh-control";
import { ActivityListSkeleton } from "@shared/components/app-shimmer";

type FilterType = "all" | TransactionType;

const FILTERS: { label: string; value: FilterType }[] = [
  { label: "All", value: "all" },
  { label: "Deposit", value: "deposit" },
  { label: "Withdrawal", value: "withdrawal" },
  { label: "Buy", value: "buy" },
  { label: "Sell", value: "sell" },
  { label: "Swap", value: "swap" },
];

export default function Activity() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const { isLoading, isFetching, data, refetch } = useGetTransactionsQuery(
    {
      type: activeFilter === "all" ? undefined : activeFilter,
    },
    { refetchOnMountOrArgChange: true },
  );

  const transactions = data?.data ?? [];

  const loading = isLoading || isFetching;
  return (
    <AppScreenView
      header={<TabHeader />}
      useViewAsScrollView
      hasSafeArea={false}
      padding={{ horizontal: 0 }}
    >
      <View
        style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 }}
      >
        <SectionHeader
          title="Recent Activity"
          subtitle="Deposits, withdrawals, buys, sells, and swaps."
        />
      </View>

      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              style={[
                styles.filterPill,
                activeFilter === filter.value && styles.filterPillActive,
              ]}
              onPress={() => setActiveFilter(filter.value)}
            >
              <AppText
                size={14}
                color={
                  activeFilter === filter.value
                    ? Colors.onPrimary
                    : Colors.onSurface
                }
              >
                {filter.label}
              </AppText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={{ flex: 1 }}>
        {loading && transactions.length === 0 ? (
          <View style={{ paddingHorizontal: 20 }}>
            <ActivityListSkeleton />
          </View>
        ) : (
          <AppSeparatedView
            style={{ flex: 1 }}
            isScrollable={true}
            refreshControl={
              <AppRefreshControl refreshing={isFetching} onRefresh={refetch} />
            }
            contentContainerStyle={
              transactions.length === 0
                ? { flex: 1 }
                : { paddingHorizontal: 20 }
            }
            emptyComponent={() => (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <AppText variant="bold" size={16} color={Colors.onSecondary}>
                  No activity found
                </AppText>
              </View>
            )}
          >
            {transactions.map((transaction) => (
              <UserActivityCard key={transaction.id} activity={transaction} />
            ))}
          </AppSeparatedView>
        )}
      </View>
    </AppScreenView>
  );
}

const styles = StyleSheet.create({
  filterContainer: {
    marginBottom: 20,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.background,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 300,
  },
});
