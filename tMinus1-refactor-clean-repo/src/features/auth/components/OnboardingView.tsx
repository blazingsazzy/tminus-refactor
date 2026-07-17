import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  View,
} from "react-native";
import { ProgressIndicator } from "./ProgressIndicator";
import { Colors } from "@shared/theme/colors";
import {
  Onboarding1Svg,
  Onboarding2Svg,
  Onboarding3Svg,
} from "@shared/components/icons";
import { AppText } from "@shared/components/app-text";
import { AppButton } from "@shared/components/app-button";
import { SvgProps } from "react-native-svg";
import { FC, useRef, useState } from "react";
import { useRouter } from "expo-router";
import { useAppDispatch } from "@core/store/hooks";
import { completeOnboarding } from "@core/store/slices/sessionSlice";

const width = Dimensions.get("window").width;

export const OnboardingView = () => {
  const router = useRouter();
  const [stage, setStage] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const dispatch = useAppDispatch();

  const handleStageChange = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setStage(e.nativeEvent.contentOffset.x / width);
  };

  const handleProgressSelect = (index: number) => {
    setStage(index);
    scrollViewRef.current?.scrollTo({ x: index * width, animated: true });
  };

  const handleNext = async () => {
    if (stage < 2) {
      setStage(stage + 1);
      scrollViewRef.current?.scrollTo({
        x: (stage + 1) * width,
        animated: true,
      });
    } else {
      await dispatch(completeOnboarding());
      router.replace("/(auth)");
    }
  };

  return (
    <View style={{ alignItems: "center", position: "relative" }}>
      <Image
        source={require("@assets/images/onboarding-bg.png")}
        style={{ position: "absolute" }}
      />
      <ScrollView
        style={{ paddingTop: 93 }}
        ref={scrollViewRef}
        onScroll={handleStageChange}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
      >
        <Stage
          title="Trade anytime anywhere"
          desc="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore."
          icon={Onboarding1Svg}
        />
        <Stage
          title="Save and invest at the same time"
          desc="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore."
          icon={Onboarding2Svg}
        />
        <Stage
          title="Transact fast and easy"
          desc="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore."
          icon={Onboarding3Svg}
        />
      </ScrollView>
      <View style={{ paddingVertical: 24 }}>
        <ProgressIndicator active={stage} onSelect={handleProgressSelect} />
      </View>
      <View style={{ width: "100%", paddingHorizontal: 117 }}>
        <AppButton onPress={handleNext}>
          {stage === 2 ? "Get Started" : "Next"}
        </AppButton>
      </View>
    </View>
  );
};

const Stage = ({
  title,
  desc,
  icon,
}: {
  title: string;
  desc: string;
  icon: FC<SvgProps>;
}) => {
  const Icon = icon;
  return (
    <View style={{ width: width, alignItems: "center" }}>
      <Icon />
      <View
        style={{
          flexDirection: "column",
          alignItems: "center",
          marginTop: 37,
          gap: 24,
          paddingHorizontal: 24,
        }}
      >
        <AppText size={24} color={Colors.onSecondary}>
          {title}
        </AppText>
        <AppText
          size={18}
          color={Colors.outlined}
          style={{ textAlign: "center" }}
        >
          {desc}
        </AppText>
      </View>
    </View>
  );
};
