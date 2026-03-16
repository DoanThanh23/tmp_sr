// rspack.config.mjs
//
// ✅ Native host (Android / iOS) architecture:
//   - Host is a native app, NOT a React Native app.
//   - No Module Federation needed — the host loads a plain JS bundle from a URL (CMS/CDN).
//   - The native host passes ALL config via ReactRootView initialProperties (plain JSON).
//   - See src/host/README.md for the full native integration guide.
//
// Build:         yarn bundle:ios  /  yarn bundle:android
// Build output:  build/<platform>/index.bundle   (assets are inlined as base64)
// Upload to CMS: https://your-cms.example.com/mini_app_base/<platform>/index.bundle
//
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Repack from '@callstack/repack';
import rspack from '@rspack/core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default Repack.defineRspackConfig((env) => {
  const { platform = 'ios', mode = 'development', context = __dirname, devServer } = env ?? {};
  // devServer is set when running `yarn start` — Re.Pack's DevelopmentPlugin already injects
  // __PUBLIC_HOST__, __PUBLIC_PORT__, version globals, etc. in that mode. Only add our own
  // DefinePlugin fallbacks when building a standalone bundle (no devServer), otherwise
  // rspack warns about conflicting values.
  const isBundleMode = !devServer;

  return {
    mode,
    context,
    entry: './index.js',

    output: {
      // uniqueName avoids collisions when multiple RN bundles coexist in the same native host
      uniqueName: 'mini_app_base',
      // Platform-specific output directory — upload contents to CMS
      path: `${context}/build/${platform}`,
      // Predictable filename the native host can reference by name
      filename: 'index.bundle',
    },

    resolve: {
      ...Repack.getResolveOptions({ enablePackageExports: true }),
      alias: {
        ...(Repack.getResolveOptions().alias ?? {}),
        // Force axios to use the browser build (RN-compatible, no Node.js deps)
        axios: path.resolve(__dirname, 'node_modules/axios/dist/browser/axios.cjs'),
        // Path aliases — must mirror tsconfig.json paths and babel.config.js alias
        '@app':       path.resolve(__dirname, 'src/app'),
        '@bootstrap': path.resolve(__dirname, 'src/bootstrap'),
        '@core':      path.resolve(__dirname, 'src/core'),
        '@features':  path.resolve(__dirname, 'src/features'),
        '@shared':    path.resolve(__dirname, 'src/shared'),
        '@host':      path.resolve(__dirname, 'src/host'),
      },
      fallback: {
        crypto: false, stream: false, http: false,
        https: false, zlib: false, util: false, buffer: false, url: false,
      },
    },

    module: {
      rules: [
        {
          test: /\.[cm]?[jt]sx?$/,
          type: 'javascript/auto',
          use: {
            loader: '@callstack/repack/babel-swc-loader',
            parallel: true,
            options: {},
          },
        },
        // inline: true — embeds image/font assets directly into the bundle as base64.
        // This makes the bundle self-contained: single file upload to CMS, no asset folder.
        ...Repack.getAssetTransformRules({ inline: true }),
      ],
    },

    optimization: {
      minimizer: [
        // Preserve function/class names so React Navigation's component-name
        // validation doesn't fail on production bundles.
        // Note: rspack's SwcJsMinimizerRspackPlugin takes options directly (no minimizerOptions wrapper).
        new rspack.SwcJsMinimizerRspackPlugin({
          mangle: {
            keep_function_names: true,
          },
        }),
      ],
    },

    plugins: [
      // Re.Pack plugin handles RN-specific runtime requirements (asset URLs, __DEV__, etc.)
      new Repack.RepackPlugin(),

      // When building for a real device (no devServer), DevelopmentPlugin is
      // skipped and never injects __PUBLIC_HOST__ / __PUBLIC_PORT__ / etc.
      // Re.Pack's getDevServerLocation runtime module still references them,
      // causing a ReferenceError at launch. Provide safe no-op fallbacks here.
      // Skip in devServer mode — Re.Pack's DevelopmentPlugin handles them there
      // (and using both causes "conflicting values" warnings).
      ...(isBundleMode ? [new rspack.DefinePlugin({
        __PUBLIC_HOST__:     JSON.stringify('localhost'),
        // Note: Re.Pack injects these as raw numbers, so match that type
        __PUBLIC_PORT__:     8081,
        __PUBLIC_PROTOCOL__: JSON.stringify('http'),
        __PLATFORM__:        JSON.stringify(platform),
        __REACT_NATIVE_MAJOR_VERSION__: 0,
        __REACT_NATIVE_MINOR_VERSION__: 83,
        __REACT_NATIVE_PATCH_VERSION__: 0,
      })] : []),
    ],
  };
});