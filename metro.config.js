const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  transformer: {
    // React Navigation validates that screen components start with an uppercase
    // letter. When Metro builds a production bundle (--dev false), Terser
    // minifies function names to single lowercase letters, breaking this check.
    // keep_fnames + keep_classnames preserve the original names.
    minifierConfig: {
      keep_classnames: true,
      keep_fnames: true,
      mangle: {
        keep_fnames: true,
      },
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
