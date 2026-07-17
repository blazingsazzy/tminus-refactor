import { Colors } from "@shared/theme/colors";
import { AppText } from "@shared/components/app-text";
import { View } from "react-native";
import { CandleData as Candle } from "@shared/types";
import AppCandleChart from "@shared/components/app-candle-chart";
import { BulkIconFullScreenSvg } from "@shared/components/icons";

type Props = {
  data: Candle[];
  isLoading?: boolean;
};

function formatPrice(v: number) {
  return Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(v);
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CandleChartScaffold({ data, isLoading }: Props) {
  if (!data.length) {
    return null;
  }

  const highs = data.map((d) => d.highUsd);
  const lows = data.map((d) => d.lowUsd);

  const max = Math.max(...highs);
  const min = Math.min(...lows);

  const prices = Array.from({ length: 5 }, (_, i) => {
    return max - ((max - min) / 4) * i;
  });

  const timeLabels = [
    data[0],
    data[Math.floor(data.length * 0.25)],
    data[Math.floor(data.length * 0.5)],
    data[Math.floor(data.length * 0.75)],
    data[data.length - 1],
  ];

  return (
    <View
      style={{
        height: 320,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 16,
        backgroundColor: Colors.surface,
      }}
    >
      <View
        style={{
          flex: 1,
          flexDirection: "row",
        }}
      >
        <View
          style={{
            flex: 1,
          }}
        >
          <AppCandleChart data={data} isLoading={isLoading} />

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 12,
              paddingRight: 40,
            }}
          >
            {timeLabels.map((item) => (
              <AppText key={item.time} size={11} color={Colors.outlined}>
                {formatTime(item.time)}
              </AppText>
            ))}
          </View>
        </View>
        <View
          style={{
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          {prices.map((price) => (
            <AppText key={price} size={11} color={Colors.outlined}>
              {formatPrice(price)}
            </AppText>
          ))}
          <BulkIconFullScreenSvg />
        </View>
      </View>
    </View>
  );
}
