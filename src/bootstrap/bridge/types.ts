export type ThemeMode = 'light' | 'dark';

export type ThemeTokens = {
  mode: ThemeMode;

  colors: {
    background: string;
    surface: string;
    text: string;
    mutedText: string;

    primary: string;
    primaryText: string;

    border: string;
    danger: string;
    warning: string;
    success: string;
  };

  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };

  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };

  typography: {
    fontFamily?: string;
    fontSize: {
      xs: number;
      sm: number;
      md: number;
      lg: number;
      xl: number;
      xxl: number;
    };
    lineHeight: {
      sm: number;
      md: number;
      lg: number;
    };
    fontWeight: {
      regular: '400' | '500' | '600' | '700' | string;
      medium: '500' | '600' | '700' | string;
      semibold: '600' | '700' | string;
      bold: '700' | string;
    };
  };
};

export type MiniAppHostBridge = {
  // Required — all JSON-serializable, safe to pass as ReactRootView initialProperties
  theme: ThemeTokens;
  apiBaseUrl: string;

  /**
   * Bearer token for API calls.
   * Passed as a plain string via initialProperties.
   *
   * Token expiry handling:
   *   When a 401 is received, the mini app calls `HostBridgeModule.tokenExpired()`
   *   (a NativeModule the host app must expose). The host must:
   *     1. Implement the NativeModule — see src/host/README.md
   *     2. Refresh the token inside that method
   *     3. Re-mount the ReactRootView with an updated `accessToken`
   */
  accessToken?: string;

  // Optional
  locale?: string;     // e.g. "vi-VN"
  timezone?: string;   // e.g. "Asia/Bangkok"

  // Only available in standalone / dev mode (functions cannot be serialized to JSON)
  onEvent?: (name: string, payload?: any) => void;

  // Versioning / diagnostics
  hostVersion?: string;
  miniAppVersion?: string;
};