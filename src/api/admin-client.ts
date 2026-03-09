import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { toast } from "sonner";
import { queryClient } from "./client";

export const adminApiClient = axios.create({
  baseURL: import.meta.env.VITE_ADMIN_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

adminApiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor to handle common errors
adminApiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// API error type
export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}
export const parseApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return error.response.data as ApiError;
  }
  return { message: "An unexpected error occurred" };
};

export const adminApiRequest = async <T>(
  config: AxiosRequestConfig,
): Promise<T> => {
  try {
    const response = await adminApiClient(config);
    return response.data.data;
  } catch (error) {
    toast.error(parseApiError(error).code, {
      description: parseApiError(error).message,
    });
    const isAuthError =
      axios.isAxiosError(error) && error.response?.status === 401;
    if (isAuthError) {
      queryClient.clear();
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_type");
      setTimeout(() => {
        window.location.href = "/admin/sign-in";
      }, 1500);
    }

    throw parseApiError(error);
  }
};
