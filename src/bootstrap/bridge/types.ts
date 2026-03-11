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
  // Required
  theme: ThemeTokens;
  apiBaseUrl: string;
  getAccessToken: () => Promise<string | null>;

  // Optional
  locale?: string; // e.g. "vi-VN"
  timezone?: string; // e.g. "Asia/Bangkok"
  onEvent?: (name: string, payload?: any) => void;

  // Versioning / diagnostics
  hostVersion?: string;
  miniAppVersion?: string;
};