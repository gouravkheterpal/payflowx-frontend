import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/app/store";
import { clearCredentials, setCredentials } from "@/features/auth/authSlice";

export interface ApiResponse<T> { success: boolean; message: string; data: T }
export interface AuthResponse { accessToken: string; refreshToken: string; tokenType?: string }
export interface Wallet { walletId: string; userId: string; balance: number; currency: string; status: string }
export interface Transaction { id?: string; transactionId?: string; walletId?: string; amount: number; type: "CREDIT" | "DEBIT" | string; status: string; reference?: string; description?: string; createdAt: string }
export interface Page<T> { content: T[]; totalElements: number; totalPages: number; number: number; size: number }
export interface RegisterPayload { fullName: string; email: string; password: string }
export interface LoginPayload { email: string; password: string }

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    headers.set("Accept", "application/json");
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401) {
    const state = api.getState() as RootState;
    const refreshToken = state.auth.refreshToken;
    if (refreshToken) {
      const refreshed = await rawBaseQuery({ url: "/v1/auth/refresh", method: "POST", body: { refreshToken } }, api, extraOptions);
      if (refreshed.data && typeof refreshed.data === "object" && "accessToken" in refreshed.data) {
        const tokens = refreshed.data as AuthResponse;
        api.dispatch(setCredentials({ ...tokens, email: state.auth.email ?? "", fullName: state.auth.fullName ?? undefined }));
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(clearCredentials());
      }
    } else {
      api.dispatch(clearCredentials());
    }
  }
  return result;
};

export const api = createApi({
  reducerPath: "api", baseQuery: baseQueryWithReauth,
  tagTypes: ["Wallet", "Transactions"],
  endpoints: (builder) => ({
    register: builder.mutation<AuthResponse, RegisterPayload>({ query: (body) => ({ url: "/v1/auth/register", method: "POST", body }) }),
    login: builder.mutation<AuthResponse, LoginPayload>({ query: (body) => ({ url: "/v1/auth/login", method: "POST", body }) }),
    refresh: builder.mutation<AuthResponse, { refreshToken: string }>({ query: (body) => ({ url: "/v1/auth/refresh", method: "POST", body }) }),
    logout: builder.mutation<void, { refreshToken: string }>({ query: (body) => ({ url: "/v1/auth/logout", method: "POST", body }) }),
    getMyWallet: builder.query<ApiResponse<Wallet>, string>({ query: () => "/v1/wallets/me", providesTags: (_result, _error, email) => [{ type: "Wallet", id: email }] }),
    creditMyWallet: builder.mutation<ApiResponse<Wallet>, { amount: number }>({ query: (body) => ({ url: "/v1/wallets/me/credit", method: "POST", body }), invalidatesTags: ["Wallet", "Transactions"] }),
    debitMyWallet: builder.mutation<ApiResponse<Wallet>, { amount: number }>({ query: (body) => ({ url: "/v1/wallets/me/debit", method: "POST", body }), invalidatesTags: ["Wallet", "Transactions"] }),
    getTransactions: builder.query<ApiResponse<Page<Transaction>>, { userId: string; page?: number; size?: number }>({ query: ({ userId, page = 0, size = 10 }) => `/v1/users/${userId}/transactions?page=${page}&size=${size}&sort=createdAt,desc`, providesTags: ["Transactions"] }),
    transfer: builder.mutation<unknown, { receiverEmail: string; amount: number; description?: string; idempotencyKey: string }>({ query: ({ idempotencyKey, ...body }) => ({ url: "/v1/payments/transfer", method: "POST", headers: { "Idempotency-Key": idempotencyKey }, body }), invalidatesTags: ["Wallet", "Transactions"] }),
  }),
});

export const { useRegisterMutation, useLoginMutation, useRefreshMutation, useLogoutMutation, useGetMyWalletQuery, useCreditMyWalletMutation, useDebitMyWalletMutation, useGetTransactionsQuery, useTransferMutation } = api;
