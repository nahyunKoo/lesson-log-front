import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: 'ExportDefaultDeclaration', message: '이름 있는 내보내기(export function Name)를 사용하세요.' },
      ],
    },
  },
  ...[
    { folder: 'types', banned: ['utils', 'storage', 'components', 'pages'] },
    { folder: 'utils', banned: ['storage', 'components', 'pages'] },
    { folder: 'storage', banned: ['components', 'pages'] },
    { folder: 'components', banned: ['pages'] },
  ].map(({ folder, banned }) => ({
    files: [`src/${folder}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: banned.map((name) => `**/${name}/**`),
              message: `${folder}에서는 ${banned.join(', ')}를 import하지 않아요. docs/code-guide.md 1장을 보세요.`,
            },
          ],
        },
      ],
    },
  })),
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/storage/**'],
    rules: {
      'no-restricted-globals': ['error', { name: 'localStorage', message: 'src/storage의 함수를 사용하세요.' }],
      'no-restricted-properties': [
        'error',
        { object: 'window', property: 'localStorage', message: 'src/storage의 함수를 사용하세요.' },
      ],
    },
  },
])
