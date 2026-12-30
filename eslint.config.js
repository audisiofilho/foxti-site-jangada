// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const DOMAIN_IS_PURE =
  'A regra de negócio não conhece tela, armazenamento nem biblioteca: receba os dados por parâmetro.';
const DOMAIN_HAS_NO_CLOCK =
  'O domínio não lê o relógio: receba o momento (Instant ou CalendarDay) de quem chama.';

export default defineConfig(
  globalIgnores(['dist', 'dist-ssr', 'coverage', 'playwright-report', 'test-results']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      'no-console': 'error',
      eqeqeq: 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/domain/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '^(?!\\./)', message: DOMAIN_IS_PURE }] },
      ],
      'no-restricted-globals': [
        'error',
        ...['window', 'document', 'localStorage', 'navigator', 'crypto', 'fetch'].map((name) => ({
          name,
          message: DOMAIN_IS_PURE,
        })),
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'NewExpression[callee.name="Date"][arguments.length=0]',
          message: DOMAIN_HAS_NO_CLOCK,
        },
        {
          selector: 'CallExpression[callee.object.name="Date"][callee.property.name="now"]',
          message: DOMAIN_HAS_NO_CLOCK,
        },
        {
          selector: 'CallExpression[callee.object.name="Math"][callee.property.name="random"]',
          message: DOMAIN_HAS_NO_CLOCK,
        },
      ],
    },
  },
  {
    files: ['**/*.{js,mjs}'],
    ignores: ['scripts/service-worker.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['scripts/service-worker.js'],
    languageOptions: { globals: globals.serviceworker },
  },
);
