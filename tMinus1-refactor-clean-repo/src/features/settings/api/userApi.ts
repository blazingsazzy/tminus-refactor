import {
  MeResponse,
  UserUpdateRequest,
  SettingsResponse,
  UserSettings,
  UpdatePinRequest,
  DeviceRegisterRequest,
  DeviceTokenResponse,
  AssetListResponse,
  WatchlistSymbolsResponse,
  NotificationsResponse,
  NotificationResponse,
  ApiResponse,
  PriceAlertsResponse,
  PriceAlertResponse,
  PriceAlertRequest,
  GetDevicesResponse,
} from "@shared/types";
import { api } from "@services/api/api";

export const userApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    updateMe: builder.mutation<MeResponse, UserUpdateRequest>({
      query: (data) => ({
        url: "/me",
        method: "PATCH",
        body: data,
      }),
    }),
    getMe: builder.query<MeResponse, void>({
      query: () => ({
        url: "/me",
      }),
    }),
    getSettings: builder.query<SettingsResponse, void>({
      query: () => ({
        url: "/me/settings",
      }),
    }),
    updateSettings: builder.mutation<SettingsResponse, Partial<UserSettings>>({
      query: (data) => ({
        url: "/me/settings",
        method: "PATCH",
        body: data,
      }),
    }),
    updatePin: builder.mutation<ApiResponse<{ updated: boolean }>, UpdatePinRequest>({
      query: (data) => ({
        url: "/me/pin",
        method: "PATCH",
        body: data,
      }),
    }),

    getDevice: builder.query<GetDevicesResponse, void>({
      query: () => ({
        url: "/me/devices",
      }),
    }),
    registerDevice: builder.mutation<DeviceTokenResponse, DeviceRegisterRequest>({
      query: (data) => ({
        url: "/me/devices",
        method: "POST",
        body: data,
      }),
    }),
    deleteDevice: builder.mutation<ApiResponse<{ deleted: boolean }>, string>({
      query: (token) => ({
        url: `/me/devices/${token}`,
        method: "DELETE",
      }),
    }),
    getWatchlist: builder.query<AssetListResponse, void>({
      query: () => ({
        url: "/me/watchlist",
      }),
    }),
    addToWatchlist: builder.mutation<WatchlistSymbolsResponse, string>({
      query: (symbol) => ({
        url: `/me/watchlist/${symbol}`,
        method: "POST",
      }),
    }),
    removeFromWatchlist: builder.mutation<WatchlistSymbolsResponse, string>({
      query: (symbol) => ({
        url: `/me/watchlist/${symbol}`,
        method: "DELETE",
      }),
    }),
    getNotifications: builder.query<NotificationsResponse, void>({
      query: () => ({
        url: "/me/notifications",
      }),
    }),
    getPriceAlerts: builder.query<PriceAlertsResponse, void>({
      query: () => ({
        url: "/me/price-alerts",
      }),
    }),
    createPriceAlert: builder.mutation<PriceAlertResponse, PriceAlertRequest>({
      query: (data) => ({
        url: "/me/price-alerts",
        method: "POST",
        body: data,
      }),
    }),
    deletePriceAlertById: builder.mutation<void, string>({
      query: (id) => ({
        url: `/me/price-alerts/${id}`,
        method: "DELETE",
      }),
    }),
    updatePriceAlertById: builder.mutation<PriceAlertResponse, { id: string; data: PriceAlertRequest }>({
      query: ({ id, data }) => ({
        url: `/me/price-alerts/${id}`,
        method: "PATCH",
        body: data,
      }),
    }),
    markNotificationAsRead: builder.mutation<NotificationResponse, string>({
      query: (notificationId) => ({
        url: `/me/notifications/${notificationId}/read`,
        method: "PATCH",
      }),
    }),
    markAllNotificationsAsRead: builder.mutation<ApiResponse<{ updated: boolean }>, void>({
      query: () => ({
        url: "/me/notifications/read-all",
        method: "PATCH",
      }),
    }),
  }),
});

export const {
  useGetMeQuery,
  useUpdateMeMutation,
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useUpdatePinMutation,
  useRegisterDeviceMutation,
  useDeleteDeviceMutation,
  useGetDeviceQuery,
  useGetWatchlistQuery,
  useAddToWatchlistMutation,
  useRemoveFromWatchlistMutation,
  useGetNotificationsQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useGetPriceAlertsQuery,
  useCreatePriceAlertMutation,
  useDeletePriceAlertByIdMutation,
  useUpdatePriceAlertByIdMutation,
} = userApi;
