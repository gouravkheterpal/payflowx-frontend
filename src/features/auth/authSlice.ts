import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  email: string | null;
  fullName: string | null;
}

const STORAGE_KEY = "payflowx.auth";

function readStoredAuth(): AuthState {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY);
    if (value) return JSON.parse(value) as AuthState;
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
  }
  return { accessToken: null, refreshToken: null, email: null, fullName: null };
}

const initialState = readStoredAuth();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{
        accessToken: string;
        refreshToken: string;
        email: string;
        fullName?: string;
      }>,
    ) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.email = action.payload.email;
      state.fullName = action.payload.fullName ?? null;
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    clearCredentials: () => {
      sessionStorage.removeItem(STORAGE_KEY);
      return { accessToken: null, refreshToken: null, email: null, fullName: null };
    },
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
