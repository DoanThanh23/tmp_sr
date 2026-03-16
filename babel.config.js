module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['.'],
        alias: {
          '@app':       './src/app',
          '@bootstrap': './src/bootstrap',
          '@core':      './src/core',
          '@features':  './src/features',
          '@shared':    './src/shared',
          '@host':      './src/host',
        },
      },
    ],
    'react-native-reanimated/plugin',
  ],
};
