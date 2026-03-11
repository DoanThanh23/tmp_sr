import axios, { type AxiosInstance } from 'axios';
import type { MiniAppHostBridge } from '../../bootstrap/bridge/types';

export function createHttpClient(bridge: MiniAppHostBridge): AxiosInstance {
  const http = axios.create({
    baseURL: bridge.apiBaseUrl,
    timeout: 20000,
  });

  http.interceptors.request.use(async (config) => {
    const token = await bridge.getAccessToken();
    if (token) {
      config.headers = config.headers ?? {};
      // Axios headers type is a bit loose in RN, keep it simple
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
    return config;
  });

  http.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err?.response?.status;
      if (status === 401) {
        bridge.onEvent?.('AUTH_EXPIRED');
      }
      return Promise.reject(err);
    }
  );

  return http;
}