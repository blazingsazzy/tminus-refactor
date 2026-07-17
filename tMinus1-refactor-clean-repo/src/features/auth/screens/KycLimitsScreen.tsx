import { Colors } from "@shared/theme/colors";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { StyleSheet, View } from "react-native";
import { useAppSelector } from "@core/store/hooks";

export default function KYCLimitsScreen() {
  const user = useAppSelector((state) => state.session.user);
  const status = user?.kycStatus;

  return (
    <AppScreenView hasSafeArea={false} padding={{ horizontal: 20 }}>
      <View style={{ gap: 8 }}>
        <AppText size={20} variant="bold" color={Colors.onSecondary}>
          Account limits
        </AppText>
        <AppText>
          Your verification level controls trade, withdrawal, and sandbox deposit access.
        </AppText>
      </View>
      <View style={{ gap: 24, marginTop: 24 }}>
        <LimitCard
          title="Starter Account (Level 0)"
          isActive={!status || status === "failed" || status === "rejected"}
          limits={[
            { label: "Trade", value: "Locked", isLocked: true },
            { label: "Withdrawal", value: "Locked", isLocked: true },
            { label: "Sandbox Deposit", value: "$100" },
          ]}
        />
        <LimitCard
          title="Review (Level 1)"
          isActive={status === "pending"}
          limits={[
            { label: "Trade", value: "Locked", isLocked: true },
            { label: "Withdrawal", value: "Locked", isLocked: true },
            { label: "Sandbox Deposit", value: "$250" },
          ]}
        />
        <LimitCard
          title="Verified (Level 2)"
          isActive={status === "approved"}
          limits={[
            { label: "Trade", value: "$5,000" },
            { label: "Withdrawal", value: "$2,500" },
            { label: "Sandbox Deposit", value: "Unlimited" },
          ]}
        />
      </View>
    </AppScreenView>
  );
}

function LimitCard({
  title,
  limits,
  isActive,
}: {
  title: string;
  isActive: boolean;
  limits: { label: string; value: string; isLocked?: boolean }[];
}) {
  return (
    <View
      style={[
        styles.limitCard,
        isActive && { borderColor: Colors.primary, borderWidth: 2 },
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <AppText variant="bold" size={18} color={Colors.onSecondary}>
          {title}
        </AppText>
        {isActive && (
          <View style={styles.activeBadge}>
            <AppText size={10} variant="bold" color={Colors.onPrimary}>
              ACTIVE
            </AppText>
          </View>
        )}
      </View>
      <View style={{ gap: 12 }}>
        {limits.map((limit, index) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <AppText color={Colors.onSurface}>{limit.label}</AppText>
            <AppText
              variant="bold"
              color={limit.isLocked ? Colors.error : Colors.onSecondary}
            >
              {limit.value}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  limitCard: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  activeBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
});
