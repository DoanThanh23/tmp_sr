import React from 'react';
import { StandaloneApp } from './src/bootstrap/StandaloneApp';
import MiniAppRoot from './src/bootstrap/MiniAppRoot';
import { ErrorBoundary } from './src/shared/components/ErrorBoundary';
import type { MiniAppHostBridge } from './src/bootstrap/bridge/types';

/**
 * Root component registered with AppRegistry as "mini_app_base".
 *
 * Mode detection:
 *  - Native host (Android / iOS):
 *      The native ReactRootView / RCTRootView passes initialProperties as plain
 *      JSON — all bridge fields are JSON-serializable (no functions).
 *      Detected by the presence of `apiBaseUrl`.
 *      `theme` is accepted as either an object or a JSON string.
 *
 *  - Standalone (development / Metro):
 *      No props → StandaloneApp with hardcoded dev config.
 *
 * @example Android (Kotlin)
 * ```kotlin
 * val props = Bundle().apply {
 *   putString("apiBaseUrl", "https://api.example.com")
 *   putString("accessToken", token)
 *   putBundle("theme", themeAsBundle)
 *   putString("locale", "vi-VN")
 *   putString("timezone", "Asia/Bangkok")
 *   putString("hostVersion", BuildConfig.VERSION_NAME)
 * }
 * reactRootView.startReactApplication(reactInstanceManager, "mini_app_base", props)
 * ```
 *
 * @example iOS (Swift)
 * ```swift
 * let props: [String: Any] = [
 *   "apiBaseUrl": "https://api.example.com",
 *   "accessToken": token,
 *   "theme": themeAsDictionary,
 *   "locale": "vi-VN",
 *   "timezone": "Asia/Bangkok",
 *   "hostVersion": Bundle.main.releaseVersionNumber
 * ]
 * RCTRootView(bridge: bridge, moduleName: "mini_app_base", initialProperties: props)
 * ```
 */
function parseProps(raw: Record<string, unknown>): Record<string, unknown> {
  // `theme` may arrive as a JSON string from some native implementations
  if (typeof raw.theme === 'string') {
    try {
      return { ...raw, theme: JSON.parse(raw.theme) };
    } catch {
      // leave as-is; validateBridge will surface a clear error
    }
  }
  return raw;
}

export default function App(props: Record<string, unknown>) {
  if (props?.apiBaseUrl) {
    // Running inside a native Android / iOS host — initialProperties ARE the bridge
    return (
      <ErrorBoundary name="mini_app_base">
        <MiniAppRoot bridge={parseProps(props) as unknown as MiniAppHostBridge} />
      </ErrorBoundary>
    );
  }

  // Running standalone (Metro / Re.Pack dev server)
  return (
    <ErrorBoundary name="mini_app_base (standalone)">
      <StandaloneApp />
    </ErrorBoundary>
  );
}