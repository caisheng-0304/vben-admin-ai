export default {
  extends: ['@vben/stylelint-config'],
  overrides: [
    {
      files: [
        'playground/src/views/examples/design-system/**/*.{css,scss,vue}',
      ],
      rules: {
        'color-no-hex': true,
      },
    },
  ],
  root: true,
};
