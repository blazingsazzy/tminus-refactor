import { Colors } from "@shared/theme/colors";
import { globalStyles } from "@shared/theme/style";
import { Asset } from "@shared/types";
import { getAssetIconUrl } from "@shared/utils/utils";
import { EssentialsArrowSvg } from "@shared/components/icons";
import { AppAssetChart } from "@shared/components/app-asset-chart";
import { AppText } from "@shared/components/app-text";
import { router } from "expo-router";
import { FC } from "react";
import { Image, Pressable, View } from "react-native";
import { SvgFromUri, SvgProps } from "react-native-svg";

type HomeCardProp = {
  title: string;
  subTitle: string;
  onPress: () => void;
  icon: FC<SvgProps>;
  // To shift the icon properly in the mask
  alignment?: {
    top?: number;
    left?: number;
    bottom?: number;
    right?: number;
  };
};

export default function HomeCard(props: HomeCardProp) {
  const { icon: Icon, title, subTitle, onPress, alignment } = props;
  return (
    <Pressable onPress={onPress}>
      <View
        style={{
          backgroundColor: "#E3E8ED80",
          borderRadius: 16,
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
          padding: 12,
        }}
      >
        <View style={{ position: "relative" }}>
          <Image
            source={require("@assets/images/home-card-mask.png")}
            style={{ position: "absolute", ...alignment }}
          />
          <Icon />
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          <AppText size={16} color={Colors.surface}>
            {title}
          </AppText>
          <AppText numberOfLines={1} ellipsizeMode="tail" size={14}>
            {subTitle}
          </AppText>
        </View>
        <View
          style={{
            borderRadius: 16,
            width: 40,
            height: 40,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#E3E8ED",
          }}
        >
          <EssentialsArrowSvg />
        </View>
      </View>
    </Pressable>
  );
}

export interface TrendingAssetCardProp {
  asset: Asset;
}

export function TrendingAssetCard(props: TrendingAssetCardProp) {
  const priceIsNegative = props.asset.change24h < 0;
  const chartData =
    props.asset.sparkline?.map((d) => ({
      timestamp: new Date(d.time).getTime(),
      value: d.priceUsd,
    })) ?? [];
  const operator = priceIsNegative ? "-" : "+";
  const color = priceIsNegative ? Colors.error : Colors.success;

  return (
    <Pressable
      onPress={() => {
        router.replace(`/trades?symbol=${props.asset.symbol}`);
      }}
      style={[
        globalStyles.p3,
        globalStyles.roundedLg,
        {
          backgroundColor: Colors.onSecondary,
          shadowColor: Colors.background,
          shadowOffset: { width: 0, height: 16 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          elevation: 10,
        },
      ]}
    >
      <View
        style={[
          globalStyles.row,
          { justifyContent: "space-between", marginBottom: 8 },
        ]}
      >
        <AppText color={color} size={16} variant="bold">
          {props.asset.priceUsd}
        </AppText>
        <SvgFromUri
          uri={getAssetIconUrl(props.asset.symbol)}
          width={24}
          height={24}
        />
      </View>
      <View style={[globalStyles.row, { gap: 4, marginBottom: 16 }]}>
        <AppText
          color={Colors.background}
        >{`${props.asset.symbol}/USD`}</AppText>
        <AppText
          color={color}
        >{`${operator}${props.asset.change24h.toFixed(2)}`}</AppText>
      </View>
      <AppAssetChart
        data={chartData}
        color={color}
        width={150}
        targetPoints={20}
      />
    </Pressable>
  );
}
