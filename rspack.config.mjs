import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Repack from '@callstack/repack';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default Repack.defineRspackConfig({
  context: __dirname,
  entry: './index.js',
  resolve: {
    ...Repack.getResolveOptions(),

    // ✅ Force axios to use browser build (RN-compatible)
    alias: {
      ...(Repack.getResolveOptions().alias ?? {}),
      axios: path.resolve(__dirname, 'node_modules/axios/dist/browser/axios.cjs'),
    },

    // ✅ Prevent rspack from trying to polyfill Node core modules
    fallback: {
      crypto: false,
      stream: false,
      http: false,
      https: false,
      zlib: false,
      util: false,
      buffer: false,
      url: false,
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
      ...Repack.getAssetTransformRules(),
    ],
  },
  plugins: [new Repack.RepackPlugin()],
});