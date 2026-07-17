import {
  AuthResponse,
  LoginRequest,
  OtpRequest,
  OtpResponse,
  OtpVerifyRequest,
  RegisterRequest,
  TwoFactorSetupResponse,
  TwoFactorEnableRequest,
  TwoFactorEnabledResponse,
  TwoFactorVerifyRequest,
  TwoFactorDisableRequest,
  TwoFactorDisabledResponse,
  KycRequest,
  KycResponse,
  KycUploadRequest,
  KycUploadResponse,
} from "@shared/types";
import { api } from "@services/api/api";

export const authApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (credentials) => ({
        url: "/auth/register",
        method: "POST",
        body: credentials,
      }),
    }),
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
    }),
    requestOtp: builder.mutation<void, OtpRequest>({
      query: (data) => ({
        url: "/auth/otp/request",
        method: "POST",
        body: data,
      }),
    }),
    verifyOtp: builder.mutation<void, OtpVerifyRequest>({
      query: (data) => ({
        url: "/auth/otp/verify",
        method: "POST",
        body: data,
      }),
    }),
    getOtp: builder.query<OtpResponse, void>({
      query: () => ({
        url: "/auth/otp/request",
      }),
    }),
    setup2fa: builder.mutation<TwoFactorSetupResponse, void>({
      query: () => ({
        url: "/auth/2fa/setup",
        method: "POST",
      }),
    }),
    enable2fa: builder.mutation<
      TwoFactorEnabledResponse,
      TwoFactorEnableRequest
    >({
      query: (data) => ({
        url: "/auth/2fa/enable",
        method: "POST",
        body: data,
      }),
    }),
    verify2fa: builder.mutation<AuthResponse, TwoFactorVerifyRequest>({
      query: (data) => ({
        url: "/auth/2fa/verify",
        method: "POST",
        body: data,
      }),
    }),
    disable2fa: builder.mutation<
      TwoFactorDisabledResponse,
      TwoFactorDisableRequest
    >({
      query: (data) => ({
        url: "/auth/2fa/disable",
        method: "POST",
        body: data,
      }),
    }),
    regenerate2faCodes: builder.mutation<TwoFactorEnabledResponse, void>({
      query: () => ({
        url: "/auth/2fa/recovery-codes/regenerate",
        method: "POST",
      }),
    }),
    submitKyc: builder.mutation<KycResponse, KycRequest>({
      query: (data) => ({
        url: "/auth/kyc",
        method: "POST",
        body: data,
      }),
    }),
    getKycUploadUrl: builder.mutation<KycUploadResponse, KycUploadRequest>({
      query: (data) => ({
        url: "/auth/kyc/uploads",
        method: "POST",
        body: data,
      }),
    }),
    uploadKycFile: builder.mutation<KycUploadResponse, FormData>({
      query: (formData) => ({
        url: "/auth/kyc/uploads",
        method: "POST",
        body: formData,
      }),
    }),
    refreshToken: builder.mutation<AuthResponse, { refreshToken: string }>({
      query: (data) => ({
        url: "/auth/refresh",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useGetOtpQuery,
  useSetup2faMutation,
  useEnable2faMutation,
  useVerify2faMutation,
  useDisable2faMutation,
  useRegenerate2faCodesMutation,
  useSubmitKycMutation,
  useGetKycUploadUrlMutation,
  useUploadKycFileMutation,
} = authApi;
