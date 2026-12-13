module.exports = {
  plugins: {
    'postcss-preset-mantine': {},
    'postcss-simple-vars': {
      variables: {
        'mantine-breakpoint-xs': '36em',
        'mantine-breakpoint-sm': '48em',
        'mantine-breakpoint-md': '62em',
        'mantine-breakpoint-lg': '75em',
        'mantine-breakpoint-xl': '88em',
      },
      // This plugin runs on every CSS file Vite processes, including third-party CSS pulled in
      // via @import (e.g. @fontsource packages). Vite substitutes url() references in those files
      // with its own internal asset-hash placeholders, which occasionally contain a '$name'-shaped
      // sequence by coincidence; without `silent`, the plugin throws on it as an "undefined
      // variable" instead of just leaving it untouched (it isn't one of ours).
      silent: true,
    },
  },
};
