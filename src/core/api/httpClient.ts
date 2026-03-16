import axios, { type AxiosInstance } from 'axios';
import type { MiniAppHostBridge } from '@bootstrap/bridge/types';
import { HostBridgeModule } from '@host/HostBridgeModule';

export function createHttpClient(bridge: MiniAppHostBridge): AxiosInstance {
  const http = axios.create({
    baseURL: bridge.apiBaseUrl,
    timeout: 20000,
  });

  http.interceptors.request.use((config) => {
    if (bridge.accessToken) {
      config.headers = config.headers ?? {};
      (config.headers as any).Authorization = `Bearer ${bridge.accessToken}`;
    }
    return config;
  });

  http.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err?.response?.status;
      if (status === 401) {
        // Notify native host via NativeModule (production path).
        // HostBridgeModule.tokenExpired() is a no-op if the host hasn't registered the module.
        HostBridgeModule.tokenExpired?.();

        // JS-side callback for standalone / dev mode.
        bridge.onEvent?.('TOKEN_EXPIRED');
      }
      return Promise.reject(err);
    }
  );

  return http;
}