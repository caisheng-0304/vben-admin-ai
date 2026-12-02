// @ts-check

import { defineConfig } from '@vben/eslint-config';

export default defineConfig([
  {
    files: ['playground/src/views/examples/design-system/**/*.vue'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              importNames: ['useVbenForm'],
              message: 'Use #/adapter/form for the application form bindings.',
              name: '@vben/common-ui',
            },
          ],
        },
      ],
    },
  },
]);
