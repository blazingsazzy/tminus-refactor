import { Colors } from "@shared/theme/colors";
import { AppButton } from "@shared/components/app-button";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useAppSelector } from "@core/store/hooks";

export default function KYCInfoScreen() {
  const user = useAppSelector((state) => state.session.user);
  const status = user?.kycStatus;

  const isVerified = status === "approved";
  const isPending = status === "pending";

  const getStageContent = () => {
    if (isVerified) {
      return {
        level: "Level 2",
        title: "Verified",
        subtitle:
          "Your identity has been verified. You can now trade up to $5000 and withdraw up to $2500.",
        advantages: [
          { title: "Trade limits", advantage: "$5,000", isLocked: false },
          { title: "Withdrawal limits", advantage: "$2,500", isLocked: false },
          {
            title: "Sandbox deposit",
            advantage: "Unlimited",
            isLocked: false,
          },
        ],
      };
    }

    if (isPending) {
      return {
        level: "Level 1",
        title: "Review",
        subtitle:
          "Your documents have been submitted for review. Sandbox deposit limit is now $250.",
        advantages: [
          { title: "Trade limits", isLocked: true },
          { title: "Withdrawal limits", isLocked: true },
          {
            title: "Sandbox deposit",
            advantage: "$250 Max",
            isLocked: false,
          },
        ],
      };
    }

    return {
      level: "Level 0",
      title: "Starter Account",
      subtitle:
        "Browse markets only for now. Verify to trade, withdraw, and raise sandbox deposit limits.",
      advantages: [
        { title: "Trade limits", isLocked: true },
        { title: "Withdrawal limits", isLocked: true },
        {
          title: "Sandbox deposit",
          advantage: "$100 Max",
          isLocked: true,
        },
      ],
    };
  };

  const content = getStageContent();

  return (
    <AppScreenView hasSafeArea={false} padding={{ horizontal: 20 }}>
      <View style={{ gap: 8 }}>
        <AppText size={20} variant="bold" color={Colors.onSecondary}>
          Verify to unlock limits
        </AppText>
        <AppText>
          Complete identity verification from inside the app before high-value
          trading or withdrawals.
        </AppText>
      </View>
      <View style={{ flex: 0, marginTop: 40, gap: 16, marginBottom: 80 }}>
        <View style={styles.levelCard}>
          <View style={styles.levelBubble}>
            <AppText size={12} color={Colors.onSecondary} variant="bold">
              {content.level}
            </AppText>
          </View>
          <AppText size={24} color={Colors.onSecondary} variant="bold">
            {content.title}
          </AppText>
          <AppText style={{ textAlign: "center" }}>{content.subtitle}</AppText>
        </View>

        {content.advantages.map((adv, index) => (
          <AdvantageCard
            key={index}
            title={adv.title}
            advantage={adv.advantage}
            isLocked={adv.isLocked}
          />
        ))}
      </View>
      <View style={{ flex: 0 }}>
        {!isVerified && (
          <AppButton
            onPress={() =>
              router.push(
                `/(auth)/(kyc)/verification?status=${user?.kycStatus}`,
              )
            }
          >
            {isPending ? "View Status" : "Start Verification"}
          </AppButton>
        )}
        <AppText
          color={Colors.outlined}
          size={12}
          style={{ textAlign: "center", marginTop: 4 }}
        >
          {isVerified
            ? "You have full access to all features."
            : "You can continue browsing markets without verification."}
        </AppText>
      </View>
    </AppScreenView>
  );
}

function AdvantageCard({
  title,
  advantage,
  isLocked,
}: {
  title: string;
  advantage?: string;
  isLocked: boolean;
}) {
  const right =
    advantage != null ? (
      <AppText variant="bold" color={Colors.onSecondary}>
        {advantage}
      </AppText>
    ) : (
      <AppText color={isLocked ? Colors.error : Colors.success} variant="bold">
        {isLocked ? "Locked" : "Unlocked"}
      </AppText>
    );
  return (
    <View style={styles.advantageCard}>
      <AppText>{title}</AppText>
      <AppText>{right}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  advantageCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: Colors.background,
  },
  levelCard: {
    paddingTop: 80,
    backgroundColor: Colors.background,
    alignItems: "center",
    borderRadius: 20,
    gap: 12,
    padding: 24,
  },
  levelBubble: {
    backgroundColor: Colors.withOp(Colors.success, 0.6),
    position: "absolute",
    top: 20,
    width: 80,
    height: 80,
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
  },
});
