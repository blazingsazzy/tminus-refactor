import { StyleSheet } from "react-native";

export const globalStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  column: {
    flexDirection: "column",
    alignItems: "center",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  circle: {
    borderRadius: 100,
  },
  p1: {
    padding: 4,
  },
  p2: {
    padding: 8,
  },
  p3: {
    padding: 12,
  },
  p4: {
    padding: 16,
  },
  p5: {
    padding: 20,
  },
  roundedSm: {
    borderRadius: 8,
  },
  roundedMd: {
    borderRadius: 12,
  },
  roundedLg: {
    borderRadius: 16,
  },
  alignEnd: {
    justifyContent: 'flex-end'
  }
});
