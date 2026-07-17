import { CandleData } from "@shared/types";
import { CandlestickChart } from "react-native-wagmi-charts";
import { AppText } from "./app-text";

export default function AppCandleChart({
  data,
  isLoading = false,
}: {
  data: CandleData[];
  isLoading?: boolean;
}) {
  const mappedData = data.map((d) => ({
    timestamp: new Date(d.time).getTime(),
    open: d.openUsd,
    high: d.highUsd,
    low: d.lowUsd,
    close: d.closeUsd,
  }));

  if (isLoading) return <AppText>Loading...</AppText>;

  return (
    <CandlestickChart.Provider data={mappedData} >
      <CandlestickChart height={170} width={270}>
        <CandlestickChart.Candles />
      </CandlestickChart>
      <CandlestickChart.PriceText type="open" />
      <CandlestickChart.PriceText type="high" />
      <CandlestickChart.PriceText type="low" />
      <CandlestickChart.PriceText type="close" />
      <CandlestickChart.DatetimeText />
    </CandlestickChart.Provider>
  );
}
