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

  // Plain string token — no async function needed
  accessToken: z.string().optional(),

  locale: z.string().optional(),
  timezone: z.string().optional(),

  hostVersion: z.string().optional(),
  miniAppVersion: z.string().optional(),
});

/**
 * Validates the bridge data shape with Zod.
 * All required fields are plain JSON — safe to pass via ReactRootView initialProperties.
 * onEvent is function-typed (standalone/dev only) so it is validated separately.
 */
export function validateBridge(input: unknown): MiniAppHostBridge {
  const parsed = bridgeDataSchema.safeParse(input);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(' | ');
    throw new Error(`Invalid MiniAppHostBridge: ${msg}`);
  }

  const obj: any = input;

  if (obj.onEvent != null && typeof obj.onEvent !== 'function') {
    throw new Error('Invalid MiniAppHostBridge: onEvent must be a function if provided');
  }

  return input as MiniAppHostBridge;
}