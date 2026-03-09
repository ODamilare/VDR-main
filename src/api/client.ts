import { QueryClient } from "@tanstack/react-query";
import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { toast } from "sonner";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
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
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
export const apiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  try {
    const response = await apiClient(config);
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
        window.location.href = "/auth/sign-in";
      }, 1500);
    }

    throw parseApiError(error);
  }
  // catch (error) {
  //   const isProfileRequest = config.url?.endsWith("/profile");
  //   const isAuthError =
  //     axios.isAxiosError(error) && error.response?.status === 401;
  //   if (!(isProfileRequest && isAuthError)) {
  //     toast.error(parseApiError(error).code, {
  //       description: parseApiError(error).message,
  //     });
  //   }
  //   throw parseApiError(error);
  // }
};
