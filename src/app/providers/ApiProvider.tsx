import React, { createContext, useContext, useMemo } from 'react';
import type { AxiosInstance } from 'axios';
import type { MiniAppHostBridge } from '../../bootstrap/bridge/types';
import { createHttpClient } from '../../core/api/httpClient';

type ApiContextValue = {
  http: AxiosInstance;
};

const ApiContext = createContext<ApiContextValue | null>(null);

export function ApiProvider({ bridge, children }: { bridge: MiniAppHostBridge; children: React.ReactNode }) {
  const value = useMemo<ApiContextValue>(() => {
    return { http: createHttpClient(bridge) };
  }, [bridge]);

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

export function useApi(): ApiContextValue {
  const ctx = useContext(ApiContext);
  if (!ctx) throw new Error('useApi must be used inside ApiProvider');
  return ctx;
}