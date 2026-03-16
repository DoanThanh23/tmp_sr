import { NativeModules } from 'react-native';

/**
 * Thin wrapper around the NativeModule the native host app must expose under
 * the name "HostBridgeModule".
 *
 * All methods are optional so the mini app degrades gracefully when a method
 * hasn't been implemented yet.
 *
 * See src/host/README.md for the required Android / iOS implementation.
 */
interface IHostBridgeModule {
  /**
   * Called by the mini app when a 401 Unauthorized is received.
   * The host should refresh the access token and re-mount the ReactRootView
   * with the new token in initialProperties.
   */
  tokenExpired(): void;
}

export const HostBridgeModule: Partial<IHostBridgeModule> =
  (NativeModules.HostBridgeModule as Partial<IHostBridgeModule>) ?? {};
