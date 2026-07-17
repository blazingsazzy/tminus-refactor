import {
  AssetListResponse,
  AssetDetailResponse,
  PriceFeedResponse,
  MarketCandlesResponse,
  MarketOrderBookResponse,
  MarketTradesResponse,
  GetAssetsParams,
  GetAssetCandlesParams,
  GetAssetOrderBookParams,
  GetAssetTradesParams,
  GetTrendingAssetsParams,
  CandleData,
  AssetDetail,
} from "@shared/types";
import { api } from "@services/api/api";

export const marketApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAssets: builder.query<AssetListResponse, GetAssetsParams | void>({
      query: (params) => ({
        url: "/market/assets",
        params: params ?? undefined,
      }),
    }),
    getAssetDetail: builder.query<AssetDetail, string>({
      query: (symbol) => ({
        url: `/market/assets/${symbol}`,
      }),
      transformResponse: (response: AssetDetailResponse) => {
        return response.data;
      },
    }),
    getAssetCandles: builder.query<CandleData[], GetAssetCandlesParams>({
      query: ({ symbol, ...params }) => ({
        url: `/market/assets/${symbol}/candles`,
        params,
      }),
      transformResponse: (response: MarketCandlesResponse) => {
        return response.data;
      },
    }),
    getAssetOrderBook: builder.query<MarketOrderBookResponse, GetAssetOrderBookParams>({
      query: ({ symbol, ...params }) => ({
        url: `/market/assets/${symbol}/order-book`,
        params,
      }),
    }),
    getAssetTrades: builder.query<MarketTradesResponse, GetAssetTradesParams>({
      query: ({ symbol, ...params }) => ({
        url: `/market/assets/${symbol}/trades`,
        params,
      }),
    }),
    getTrendingAssets: builder.query<AssetListResponse, GetTrendingAssetsParams | void>({
      query: (params) => ({
        url: "/market/trending",
        params: params ?? undefined,
      }),
    }),
    getPrices: builder.query<PriceFeedResponse, void>({
      query: () => ({
        url: "/market/prices",
      }),
    }),
  }),
});

export const {
  useGetAssetsQuery,
  useGetAssetDetailQuery,
  useGetAssetCandlesQuery,
  useGetAssetOrderBookQuery,
  useGetAssetTradesQuery,
  useGetTrendingAssetsQuery,
  useGetPricesQuery,
} = marketApi;
