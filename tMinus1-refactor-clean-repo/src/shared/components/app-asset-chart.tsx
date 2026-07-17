import { LineChart } from "react-native-wagmi-charts";
import * as d3 from "d3";
import { View } from "react-native";

type AssetChartProps = {
  data: { value: number; timestamp: number }[];
  color: string;
  width?: number;
  height?: number;
  targetPoints?: number;
};

export function AppAssetChart({
  data,
  color,
  width = 120,
  height = 60,
  targetPoints = 20,
}: AssetChartProps) {
  const reducedData = reduceData(data, targetPoints);
  return (
    <View style={{ height, overflow: "hidden" }}>
      <LineChart.Provider data={reducedData}>

        <LineChart
          shape={d3.curveBasis}
          width={width}
          height={height + 20}
          style={{ marginBottom: 0, overflowY: "hidden" }}
          yGutter={1}
        >
          <LineChart.Path color={color} width={2}>
            <LineChart.Gradient color={color} />
          </LineChart.Path>
        </LineChart>
      </LineChart.Provider>
    </View>
  );
}

function reduceData(
  data: { value: number; timestamp: number }[],
  targetPoints = 20,
) {
  if (data.length <= targetPoints) return data;

  const step = Math.ceil(data.length / targetPoints);

  return data.filter((_, index) => index % step === 0);
}
