import * as z from "zod";

// =====================FORM TYPES==========================
export type SignInFormData = {
  emailOrMobile: string;
  password: string;
};

export type SignUpFormData = Omit<RegisterRequest, "phone">;

export type KycFormData = KycRequest;

// =========================ZOD SCHEMA==========================
export const SignInSchema = z.object({
  emailOrMobile: z.custom<string>((v) => {
    if (typeof v !== "string") {
      return false;
    }
    return (
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v) ||
      /^\+?[0-9]{11,15}$/.test(v)
    );
  }),
  password: z.string().min(8),
});

export const SignUpSchema = z.object({
  email: z.email(),
  fullName: z
    .string("Fullname is required")
    .min(5, { error: "Fullname must be greater than 5" }),
  password: z.string().min(8),
});

export const SignUpPhoneSchema = z.object({
  mobile: z.string().regex(/^0[0-9]{10}$/, "Invalid mobile number"),
});

export const OtpSchema = z.object({
  code: z.string().regex(/^[0-9]{6}$/, "OTP code must be 6 digits"),
});

export const UpdatePinSchema = z
  .object({
    currentPin: z.string().length(4, "PIN must be 4 digits"),
    newPin: z.string().length(4, "PIN must be 4 digits"),
    confirmPin: z.string().length(4, "PIN must be 4 digits"),
  })
  .refine((data) => data.newPin === data.confirmPin, {
    message: "PINs do not match",
    path: ["confirmPin"],
  });

export const Disable2faSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  code: z.string().min(6, "Code must be at least 6 characters"),
});

export const KycScmema = z.object({
  legalName: z.string().nonempty(),
  country: z.string().nonempty(),
  documentNumber: z.string().min(10),
  documentType: z.enum(["drivers_license", "national_id", "passport"]),
  documentImageUrl: z.string().optional(),
  documentBackImageUrl: z.string().optional(),
  selfieImageUrl: z.string().optional(),
});

export interface ErrorType {
  error: string;
  message: string;
  code?: string;
}

export interface Session {
  isOnboardingComplete: boolean;
}

export interface UserSettings {
  language: string;
  fiatCurrency: string;
  theme: string;
  priceAlerts: boolean;
  pushNotifications: boolean;
  biometricEnabled: boolean;
}

export interface User {
  id: string;
  role: string;
  fullName: string;
  email: string;
  phone: string;
  kycStatus: string;
  avatarUrl: string | null;
  watchlist: string[];
  settings: UserSettings;
  createdAt: string;
}

// =====================API TYPES==========================
export interface ApiResponse<T> {
  data: T;
}

export interface APIErrorResponse {
  error: string;
  message: string;
  code?: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
  loginType: string;
}

export interface AuthData {
  user: User;
  token: string;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresAt: string;
  expiresInSeconds: number;
  refreshTokenExpiresAt: string;
  requiresTwoFactor: false;
}

export interface Auth2FAData {
  requiresTwoFactor: boolean;
  challengeId: string;
  attemptsRemaining: number;
  expiresAt: string;
}

export type AuthResponse = ApiResponse<AuthData | Auth2FAData>;

export interface OtpRequest {
  email: string;
}

export interface OtpData {
  message: string;
  demoCode: string;
  expiresInSeconds: number;
}

export type OtpResponse = ApiResponse<OtpData>;

export interface OtpVerifyRequest {
  email: string;
  code: string;
}

export type MeResponse = ApiResponse<User>;

export type UserUpdateRequest = Partial<User>;

export interface TwoFactorSetupData {
  secret: string;
  otpauthUri: string;
  enabled: boolean;
}
export type TwoFactorSetupResponse = ApiResponse<TwoFactorSetupData>;

export interface TwoFactorEnableRequest {
  code: string;
}
export interface TwoFactorStatusData {
  enabled: boolean;
  recoveryCodes?: string[];
  recoveryCodeCount?: number;
}
export type TwoFactorEnabledResponse = ApiResponse<TwoFactorStatusData>;
export type TwoFactorDisabledResponse = ApiResponse<TwoFactorStatusData>;

export interface TwoFactorVerifyRequest {
  challengeId: string;
  code: string;
}

export interface TwoFactorDisableRequest {
  password?: string;
  code: string;
}

export type KycDocumentType = "national_id" | "passport" | "drivers_license";

export interface KycRequest {
  legalName: string;
  country: string;
  documentType: KycDocumentType;
  documentNumber: string;
  selfieImageUrl?: string;
  documentImageUrl?: string;
  documentBackImageUrl?: string;
}

export interface KycUploadRequest {
  fileName: string;
  contentType: string;
  documentKind: "document_front" | "document_back" | "selfie";
}

export interface KycUploadData {
  uploadId: string;
  provider: string;
  storageKey: string;
  uploadUrl: string;
  publicUrl: string;
  method: string;
  headers: Record<string, string>;
  expiresAt: string;
}

export type KycUploadResponse = ApiResponse<KycUploadData>;

export interface KycData {
  id: string;
  userId: string;
  legalName: string;
  country: string;
  documentType: string;
  documentNumber: string;
  selfieImageUrl?: string;
  documentImageUrl?: string;
  documentBackImageUrl?: string;
  status: string;
  submittedAt: string;
  reviewedAt?: string | null;
  reviewerNote?: string | null;
}
export type KycResponse = ApiResponse<KycData>;

export interface AssetStats {
  marketCapUsd: number;
  volume24hUsd: number;
  circulatingSupply: number;
  maxSupply: number;
  allTimeHighUsd: number;
  high24hUsd: number;
  low24hUsd: number;
  volumeToMarketCapRatio: number;
  about: string;
  websiteUrl: string;
  explorerUrl: string;
}

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  network: string;
  priceUsd: number;
  change24h: number;
  isActive: boolean;
  minBuyUsd: number;
  minSellUsd: number;
  iconUrl: string;
  sparkline?: { time: string; priceUsd: number }[];
}

export interface ChartData {
  time: string;
  priceUsd: number;
}

export interface AssetDetail extends Asset {
  chart: ChartData[];
  stat: AssetStats;
}

export type AssetResponse = ApiResponse<Asset>;
export type AssetListResponse = ApiResponse<Asset[]> & { meta?: any };
export type AssetDetailResponse = ApiResponse<AssetDetail>;

export interface PriceFeedData {
  symbol: string;
  name: string;
  priceUsd: number;
  change24h: number;
  updatedAt: string;
}
export type PriceFeedResponse = ApiResponse<PriceFeedData[]> & { meta?: any };

export type SettingsResponse = ApiResponse<UserSettings>;

export interface UpdatePinRequest {
  currentPin: string;
  newPin: string;
}

export interface DeviceRegisterRequest {
  expoPushToken: string;
  platform: "ios" | "android" | "web";
}

export interface DeviceData {
  id: string;
  userId: string;
  expoPushToken: string;
  platform: string;
  createdAt: string;
  lastSeenAt: string;
}
export type DeviceTokenResponse = ApiResponse<DeviceData>;

export type GetDevicesResponse = ApiResponse<DeviceData[]>

export type WatchlistSymbolsResponse = ApiResponse<string[]>;

export interface NotificationData {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}
export type NotificationResponse = ApiResponse<NotificationData>;
export type NotificationsResponse = ApiResponse<NotificationData[]> & {
  meta?: any;
};

export interface Balance {
  assetSymbol: string;
  available: number;
  locked: number;
}

export interface DepositAddress {
  assetSymbol: string;
  network: string;
  address: string;
  qrPayload: string;
}

export interface VerificationDetails {
  status: string;
  tier: string;
  level: number;
  label: string;
  limits: {
    depositPerTransactionUsd: number;
    tradePerTransactionUsd: number;
    withdrawalPerTransactionUsd: number;
    dailyWithdrawalUsd: number;
  };
  canTrade: boolean;
  canWithdraw: boolean;
  canUseSandboxDeposits: boolean;
}

export interface WalletData {
  wallet: {
    id: string;
    userId: string;
    fiatCurrency: string;
    depositAddresses: DepositAddress[];
    balances: Balance[];
  };
  portfolioValueUsd: number;
  portfolioValue?: number;
  portfolioCurrency?: string;
  verification?: VerificationDetails;
}
export type WalletResponse = ApiResponse<WalletData>;
export type DepositAddressesResponse = ApiResponse<DepositAddress[]> & {
  meta?: any;
};
export type DepositAddressResponse = ApiResponse<DepositAddress>;

export type TransactionStatus =
  | "pending"
  | "completed"
  | "failed"
  | "cancelled";
export type TransactionType =
  | "deposit"
  | "withdrawal"
  | "buy"
  | "transfer"
  | "sell"
  | "swap";

export interface TransactionData {
  id: string;
  userId: string;
  type: TransactionType;
  status: TransactionStatus;
  fromAsset: string;
  toAsset: string;
  fromAmount: number;
  toAmount: number;
  feeAmount: number;
  rate: number;
  reference: string;
  note?: string;
  createdAt: string;
  completedAt?: string;
}
export interface GetTransactionQuery {
  status?: TransactionStatus;
  type?: TransactionType;
  page?: number;
  limit?: number;
}
export type TransactionResponse = ApiResponse<TransactionData>;
export type TransactionListResponse = ApiResponse<TransactionData[]> & {
  meta?: any;
};

export interface DepositSimulateRequest {
  amount: number;
}
export interface DepositResponseData {
  transaction: TransactionData;
  wallet: WalletData["wallet"];
}
export type DepositResponse = ApiResponse<DepositResponseData>;

export interface WithdrawalRequest {
  assetSymbol: string;
  amount: number;
  address: string;
  network: string;
}

export interface WithdrawalData {
  id: string;
  userId: string;
  assetSymbol: string;
  amount: number;
  feeAssetAmount: number;
  address: string;
  network: string;
  status: string;
  createdAt: string;
  reviewedAt?: string | null;
  reviewerNote?: string | null;
}
export type WithdrawalResponse = ApiResponse<WithdrawalData>;
export type WithdrawalListResponse = ApiResponse<WithdrawalData[]> & {
  meta?: any;
};

export interface TransferRequest {
  assetSymbol: string;
  amount: number;
  recipient: string;
  pin: string;
}

export interface TransferData {
  reference: string;
  assetSymbol: string;
  amount: number;
  recipient: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
  };
}

export interface TransferResponseData {
  transfer: TransferData;
  transaction: TransactionData;
}

export type TransferResponse = ApiResponse<TransferResponseData>;


export interface QuoteRequest {
  type: "buy" | "sell" | "swap";
  fromAsset: string;
  toAsset: string;
  fromAmount: number;
}

export interface QuoteData {
  id: string;
  type: string;
  fromAsset: string;
  toAsset: string;
  fromAmount: number;
  toAmount: number;
  rate: number;
  feeAmount: number;
  expiresAt: string;
}
export type QuoteResponse = ApiResponse<QuoteData>;

export interface TradeExecuteRequest {
  quoteId: string;
  pin: string;
}

export interface TradeExecutionData {
  transaction: TransactionData;
  wallet: WalletData["wallet"];
}
export type TradeExecutionResponse = ApiResponse<TradeExecutionData>;

export interface GetAssetsParams {
  q?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: "symbol" | "priceUsd" | "change24h" | "minBuyUsd";
  order?: "asc" | "desc";
  include?: "sparkline";
}

export interface GetAssetCandlesParams {
  symbol: string;
  interval?: "1m" | "5m" | "15m" | "1h" | "1d";
  limit?: number;
}

export interface GetAssetOrderBookParams {
  symbol: string;
  levels?: number;
}

export interface GetAssetTradesParams {
  symbol: string;
  limit?: number;
}

export interface GetTrendingAssetsParams {
  include?: "sparkline" | "none";
}

export interface CandleData {
  time: string;
  openUsd: number;
  highUsd: number;
  lowUsd: number;
  closeUsd: number;
  volume: number;
}
export type MarketCandlesResponse = ApiResponse<CandleData[]> & { meta?: any };

export interface OrderBookLevel {
  priceUsd: number;
  amount: number;
  total: number;
}

export interface OrderBookData {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
}
export type MarketOrderBookResponse = ApiResponse<OrderBookData> & {
  meta?: any;
};

export interface MarketTrade {
  id: string;
  createdAt: string;
  priceUsd: number;
  totalUsd: number;
  amount: number;
  side: "buy" | "sell";
}
export type MarketTradesResponse = ApiResponse<MarketTrade[]> & { meta?: any };

export interface PriceAlertRequest {
  assetSymbol: string;
  targetPriceUsd: number;
  direction: "above" | "below";
  isActive?: boolean;
}

export interface PriceAlert extends PriceAlertRequest {
  id: string;
  userId: "usr_student";
  assetSymbol: "BTC";
  direction: "above";
  targetPriceUsd: number;
  isActive: boolean;
  triggeredAt?: string;
  createdAt: string;
  asset: {
    symbol: string;
    name: string;
  };
}

export type PriceAlertResponse = ApiResponse<PriceAlert>;
export type PriceAlertsResponse = ApiResponse<PriceAlert[]>;
