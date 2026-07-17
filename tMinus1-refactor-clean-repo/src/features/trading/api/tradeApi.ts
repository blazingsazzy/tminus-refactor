import {
  QuoteRequest,
  QuoteResponse,
  TradeExecuteRequest,
  TradeExecutionResponse,
} from "@shared/types";
import { api } from "@services/api/api";

export const tradeApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    createQuote: builder.mutation<QuoteResponse, QuoteRequest>({
      query: (data) => ({
        url: "/trade/quotes",
        method: "POST",
        body: data,
      }),
    }),
    executeTrade: builder.mutation<TradeExecutionResponse, TradeExecuteRequest>({
      query: (data) => ({
        url: "/trade/execute",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useCreateQuoteMutation,
  useExecuteTradeMutation,
} = tradeApi;
