import { Colors } from "@shared/theme/colors";
import { OnboardingSignUpCompletedSvg } from "@shared/components/icons";
import { AppButton } from "@shared/components/app-button";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import { router } from "expo-router";
import { Image, View } from "react-native";

export default function AccountCreatedScreen() {
  return (
    <AppScreenView hasSafeArea={false} padding={{ horizontal: 20, top: 90 }}>
      <Image
        source={require("@assets/images/onboarding-bg.png")}
        style={{ position: "absolute" }}
      />
      <View style={{ flex: 1, alignItems: "center", gap: 40 }}>
        <OnboardingSignUpCompletedSvg />
        <AppText
          variant="bold"
          size={32}
          color={Colors.onSecondary}
          style={{ textAlign: "center" }}
        >
          Your account has been successfully created!
        </AppText>
        <AppButton
          variant="default"
          onPress={() => {
            router.replace("/home");
          }}
        >
          Get Started
        </AppButton>
      </View>
    </AppScreenView>
  );
}
