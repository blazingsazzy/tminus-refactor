import {
  WalletResponse,
  DepositAddressesResponse,
  DepositAddressResponse,
  TransactionListResponse,
  TransactionResponse,
  DepositSimulateRequest,
  DepositResponse,
  WithdrawalRequest,
  WithdrawalResponse,
  TransferRequest,
  TransferResponse,
  GetTransactionQuery,
} from "@shared/types";
import { api } from "@services/api/api";

export const walletApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getWallet: builder.query<WalletResponse, void>({
      query: () => ({
        url: "/wallet",
      }),
    }),
    getDepositAddresses: builder.query<DepositAddressesResponse, void>({
      query: () => ({
        url: "/wallet/deposit-addresses",
      }),
    }),
    getDepositAddress: builder.query<DepositAddressResponse, string>({
      query: (symbol) => ({
        url: `/wallet/deposit-addresses/${symbol}`,
      }),
    }),
    getTransactions: builder.query<TransactionListResponse, GetTransactionQuery | undefined>({
      query: (params) => ({
        url: "/wallet/transactions",
        params: params,
      }),
    }),
    getTransactionDetail: builder.query<TransactionResponse, string>({
      query: (transactionId) => ({
        url: `/wallet/transactions/${transactionId}`,
      }),
    }),
    simulateDeposit: builder.mutation<DepositResponse, DepositSimulateRequest>({
      query: (data) => ({
        url: "/wallet/deposit/simulate",
        method: "POST",
        body: data,
      }),
    }),
    requestWithdrawal: builder.mutation<WithdrawalResponse, WithdrawalRequest>({
      query: (data) => ({
        url: "/wallet/withdrawals",
        method: "POST",
        body: data,
      }),
    }),
    requestTransfer: builder.mutation<TransferResponse, TransferRequest>({
      query: (data) => ({
        url: "/wallet/transfers",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useGetWalletQuery,
  useGetDepositAddressesQuery,
  useGetDepositAddressQuery,
  useGetTransactionsQuery,
  useGetTransactionDetailQuery,
  useSimulateDepositMutation,
  useRequestWithdrawalMutation,
  useRequestTransferMutation,
} = walletApi;
