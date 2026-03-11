import { z } from 'zod';
import type { MiniAppHostBridge } from './types';

const themeSchema = z.object({
  mode: z.union([z.literal('light'), z.literal('dark')]),
  colors: z.object({
    background: z.string(),
    surface: z.string(),
    text: z.string(),
    mutedText: z.string(),
    primary: z.string(),
    primaryText: z.string(),
    border: z.string(),
    danger: z.string(),
    warning: z.string(),
    success: z.string(),
  }),
  spacing: z.object({
    xs: z.number(),
    sm: z.number(),
    md: z.number(),
    lg: z.number(),
    xl: z.number(),
    xxl: z.number(),
  }),
  radius: z.object({
    sm: z.number(),
    md: z.number(),
    lg: z.number(),
    xl: z.number(),
  }),
  typography: z.object({
    fontFamily: z.string().optional(),
    fontSize: z.object({
      xs: z.number(),
      sm: z.number(),
      md: z.number(),
      lg: z.number(),
      xl: z.number(),
      xxl: z.number(),
    }),
    lineHeight: z.object({
      sm: z.number(),
      md: z.number(),
      lg: z.number(),
    }),
    fontWeight: z.object({
      regular: z.string(),
      medium: z.string(),
      semibold: z.string(),
      bold: z.string(),
    }),
  }),
});

const bridgeDataSchema = z.object({
  theme: themeSchema,
  apiBaseUrl: z.string(),

  locale: z.string().optional(),
  timezone: z.string().optional(),

  hostVersion: z.string().optional(),
  miniAppVersion: z.string().optional(),
});

/**
 * Validate data shape with Zod, validate functions with typeof checks
 * (works across Zod versions and is safer for RN runtime).
 */
export function validateBridge(input: unknown): MiniAppHostBridge {
  const parsed = bridgeDataSchema.safeParse(input);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(' | ');
    throw new Error(`Invalid MiniAppHostBridge: ${msg}`);
  }

  const obj: any = input;

  if (typeof obj.getAccessToken !== 'function') {
    throw new Error('Invalid MiniAppHostBridge: getAccessToken must be a function');
  }
  if (obj.onEvent != null && typeof obj.onEvent !== 'function') {
    throw new Error('Invalid MiniAppHostBridge: onEvent must be a function if provided');
  }

  return input as MiniAppHostBridge;
}