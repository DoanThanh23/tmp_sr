import type { MiniAppHostBridge } from './types';
import { defaultLightTheme } from '../../app/theme/tokens';

export const standaloneBridge: MiniAppHostBridge = {
  theme: defaultLightTheme,
  apiBaseUrl: 'https://jsonplaceholder.typicode.com',
  getAccessToken: async () => null,

  locale: 'en-US',
  timezone: 'Asia/Bangkok',
  onEvent: (name, payload) => {
    // eslint-disable-next-line no-console
    console.log('[MiniAppEvent]', name, payload);
  },

  hostVersion: 'standalone',
  miniAppVersion: '0.0.1',
};