import type { MiniAppHostBridge } from './types';
import { defaultLightTheme } from '@app/theme/tokens';

export const standaloneBridge: MiniAppHostBridge = {
  theme: defaultLightTheme,
  apiBaseUrl: 'https://jsonplaceholder.typicode.com',
  accessToken: '', // no real token needed in standalone/dev mode

  locale: 'en-US',
  timezone: 'Asia/Bangkok',
  onEvent: (name, payload) => {
    console.log('[MiniAppEvent]', name, payload); // dev-only logging
  },

  hostVersion: 'standalone',
  miniAppVersion: '0.0.1',
};