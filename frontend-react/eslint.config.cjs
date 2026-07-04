const reactHooks = require('eslint-plugin-react-hooks');

module.exports = [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
    ],
  },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        document: 'readonly',
        import: 'readonly',
        localStorage: 'readonly',
        module: 'readonly',
        navigator: 'readonly',
        process: 'readonly',
        test: 'readonly',
        expect: 'readonly',
        window: 'readonly',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      'arrow-parens': [
        'error',
        'as-needed',
        { requireForBlockBody: true },
      ],
      'array-bracket-newline': [
        'error',
        {
          multiline: true,
          minItems: 2,
        },
      ],
      'array-element-newline': [
        'error',
        {
          multiline: true,
          minItems: 2,
        },
      ],
      camelcase: 'off',
      'class-methods-use-this': 'off',
      'comma-dangle': [
        'error',
        {
          arrays: 'always-multiline',
          objects: 'always-multiline',
          imports: 'always-multiline',
          exports: 'always-multiline',
          functions: 'never',
        },
      ],
      'multiline-ternary': [
        'warn',
        'always-multiline',
      ],
      'newline-per-chained-call': [
        'error',
        {
          ignoreChainWithDepth: 2,
        },
      ],
      'no-duplicate-imports': 'error',
      'no-multiple-empty-lines': [
        'error',
        {
          max: 1,
          maxBOF: 0,
          maxEOF: 1,
        },
      ],
      'no-param-reassign': [
        'error',
        { props: false },
      ],
      'object-curly-newline': [
        'error',
        {
          minProperties: 2,
          multiline: true,
          consistent: true,
        },
      ],
      'object-property-newline': [
        'error',
        {
          allowAllPropertiesOnSameLine: false,
        },
      ],
      'operator-linebreak': [
        'error',
        'after',
      ],
      'padding-line-between-statements': [
        'error',
        {
          blankLine: 'always',
          prev: '*',
          next: [
            'return',
            'class',
            'export',
            'switch',
            'throw',
            'try',
            'while',
            'for',
            'block',
            'if',
          ],
        },
        {
          blankLine: 'always',
          prev: [
            'const',
            'let',
            'var',
          ],
          next: '*',
        },
        {
          blankLine: 'any',
          prev: [
            'const',
            'let',
            'var',
          ],
          next: [
            'const',
            'let',
            'var',
          ],
        },
        {
          blankLine: 'any',
          prev: ['export'],
          next: ['export'],
        },
      ],
      'react-hooks/exhaustive-deps': 'off',
      'react-hooks/rules-of-hooks': 'error',
    },
  },
];
