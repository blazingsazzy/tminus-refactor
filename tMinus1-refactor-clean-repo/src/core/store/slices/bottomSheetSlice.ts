import { Asset } from "@shared/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type TradeSheetMode = "buy" | "sell" | "swap" | null;

interface TradeSheetState {
  isOpen: boolean;
  mode: TradeSheetMode;
  fromAsset?: Asset
  toAsset?: Asset
}

const initialState: TradeSheetState = {
  isOpen: false,
  mode: null,
  fromAsset: undefined,
  toAsset: undefined,
};

const tradeSheetSlice = createSlice({
  name: "tradeSheet",
  initialState,
  reducers: {
    open: (state, action: PayloadAction<{ fromAsset?: Asset; toAsset?: Asset; mode?: TradeSheetMode }>) => {
      state.isOpen = true;
      state.mode = action.payload.mode ?? "buy";
      state.fromAsset = action.payload.fromAsset;
      state.toAsset = action.payload.toAsset;
    },


    close: (state) => {
      state.isOpen = false;
      state.mode = null;
      state.fromAsset = undefined;
      state.toAsset = undefined;
    },
  },
});

export const { open, close } = tradeSheetSlice.actions;
export default tradeSheetSlice.reducer;
