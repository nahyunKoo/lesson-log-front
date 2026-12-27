import { readFileSync } from 'node:fs'

import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import checkFile from 'eslint-plugin-check-file'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import globals from 'globals'
import tseslint from 'typescript-eslint'

import { FILES_USING_OLD_DESIGN, FILES_USING_STORAGE } from './eslint.legacy.js'

const guide = (chapter) => `(docs/code-guide.md ${chapter}장)`

const NO_DEFAULT_EXPORT = {
  selector: 'ExportDefaultDeclaration',
  message: `export default 대신 export function 이름() 으로 내보내세요. ${guide(3)}`,
}

const COMPONENT = 'FunctionDeclaration[id.name=/^[A-Z]/]'
const TOP_LEVEL_COMPONENT = `:matches(${COMPONENT}, ExportNamedDeclaration:has(> ${COMPONENT}))`
const ONE_COMPONENT_PER_FILE = {
  selector: `Program > ${TOP_LEVEL_COMPONENT} ~ ${TOP_LEVEL_COMPONENT}`,
  message: `한 파일에는 컴포넌트를 하나만 두세요. 이 컴포넌트를 새 파일로 옮기세요. ${guide(3)}`,
}

const NO_INLINE_SVG = {
  selector: 'JSXOpeningElement[name.name="svg"]',
  message: `아이콘은 src/components/common/icons.tsx에 추가하고 가져다 쓰세요. ${guide(3)}`,
}

const RAW_COLOR = String.raw`/#[0-9a-fA-F]{3,8}\b|rgba?\(/`
const NO_RAW_COLOR = [`Literal[value=${RAW_COLOR}]`, `TemplateElement[value.raw=${RAW_COLOR}]`].map(
  (selector) => ({
    selector,
    message: `색상값 대신 src/index.css의 토큰을 쓰세요. 맞는 색이 없으면 토큰부터 추가하세요. ${guide(7)}`,
  }),
)

const OLD_TOKENS = [
  ...readFileSync('src/index.css', 'utf8').matchAll(
    /^\s*--(?:color|text|radius|shadow|font)-(?!ui)([a-z0-9]+(?:-[a-z0-9]+)*):/gm,
  ),
].map(([, name]) => name)
const OLD_CLASS = new RegExp(
  `(?<![\\w-])(?:bg|text|border|ring|fill|stroke|from|via|to|divide|outline|shadow|rounded|font|placeholder|caret)(?:-[trblxyse]{1,2})?-(${OLD_TOKENS.join('|')})(?![\\w-])`,
)
const newDesignOnly = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      oldClass: `'{{ name }}'은 옛 화면용이에요. ui-로 시작하는 색, 글자 크기, 모서리를 쓰세요. ${guide(7)}`,
    },
  },
  create(context) {
    const check = (node, text) => {
      const name = OLD_CLASS.exec(text)?.[0]
      if (name) context.report({ node, messageId: 'oldClass', data: { name } })
    }
    return {
      Literal: (node) => typeof node.value === 'string' && check(node, node.value),
      TemplateElement: (node) => check(node, node.value.raw),
    }
  },
}

const banFolders = ({ folder, banned }) => ({
  group: banned.map((name) => `**/${name}/**`),
  message: `${folder} 폴더에서는 ${banned.join(', ')} 폴더를 가져다 쓸 수 없어요. 필요한 값은 인자나 props로 받으세요. ${guide(1)}`,
})

const FOLDER_BANS = [
  { folder: 'types', banned: ['utils', 'storage', 'api', 'components', 'pages'] },
  { folder: 'utils', banned: ['storage', 'api', 'components', 'pages'] },
  { folder: 'storage', banned: ['api', 'components', 'pages'] },
  { folder: 'api', banned: ['components', 'pages'] },
]
const COMPONENTS_BAN = banFolders({ folder: 'components', banned: ['pages'] })

const NO_STORAGE_IN_SCREENS = {
  group: ['groupStorage', 'journalStorage', 'lessonStorage'].map((name) => `**/storage/${name}`),
  message: `화면에서는 저장소 대신 src/api의 함수를 부르세요. 그래야 서버로 바꿀 때 화면을 안 고쳐요. ${guide(2)}`,
}

const USE_STORAGE = `화면에서 직접 쓰지 말고 src/storage의 함수를 부르세요. ${guide(2)}`
const USE_API = `화면에서 직접 쓰지 말고 src/api의 함수를 부르세요. 없으면 거기에 추가하세요. ${guide(2)}`

const banGlobals = (names, message) => ({
  'no-restricted-globals': ['error', ...names.map((name) => ({ name, message }))],
  'no-restricted-properties': [
    'error',
    ...names.map((property) => ({ object: 'window', property, message })),
  ],
})

const MAX_COMMENT_LINES = 2
const shortComments = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      tooLong: `주석이 ${MAX_COMMENT_LINES}줄을 넘어요. 코드가 하는 일은 이름으로 드러내고, 꼭 필요한 이유만 남기세요. ${guide(5)}`,
    },
  },
  create(context) {
    return {
      Program() {
        let run = []
        for (const comment of context.sourceCode.getAllComments()) {
          const previous = run.at(-1)
          const continues = previous && comment.loc.start.line === previous.loc.end.line + 1
          run = continues ? [...run, comment] : [comment]
          const lines = comment.loc.end.line - run[0].loc.start.line + 1
          if (lines > MAX_COMMENT_LINES) context.report({ loc: comment.loc, messageId: 'tooLong' })
        }
      },
    }
  },
}

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true },
    },
    linterOptions: { noInlineConfig: true },
  },
  {
    files: ['**/*.{js,ts,tsx}'],
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: { 'simple-import-sort/imports': 'error', 'simple-import-sort/exports': 'error' },
  },
  {
    files: ['src/{components,pages}/**/*.{ts,tsx}'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        {
          'src/{components,pages}/**/!(icons).tsx': 'PASCAL_CASE',
          'src/{components,pages}/**/!(*.test).ts': 'CAMEL_CASE',
        },
      ],
    },
  },
  { files: ['src/**/*.tsx'], ...jsxA11y.configs?.recommended },
  {
    files: ['src/**/*.tsx'],
    rules: {
      // 옆으로 넘기는 영역은 키보드로도 닿아야 한다.
      'jsx-a11y-x/no-noninteractive-tabindex': ['error', { roles: ['tabpanel', 'region'] }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { local: { rules: { 'short-comments': shortComments } } },
    rules: {
      eqeqeq: 'error',
      complexity: ['error', 15],
      'max-depth': ['error', 3],
      'max-lines': ['error', 200],
      'max-params': ['error', 4],
      'no-alert': 'error',
      'no-console': 'error',
      'no-nested-ternary': 'error',
      'no-warning-comments': 'error',
      'local/short-comments': 'error',
      'no-restricted-syntax': ['error', NO_DEFAULT_EXPORT],
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-expect-error': true }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            { from: 'package', package: 'react-router', name: 'NavigateFunction' },
          ],
        },
      ],
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
    },
  },
  {
    files: ['src/{components,pages}/**/*.tsx'],
    ignores: ['src/components/common/icons.tsx'],
    rules: {
      'no-restricted-syntax': ['error', NO_DEFAULT_EXPORT, ONE_COMPONENT_PER_FILE],
    },
  },
  {
    files: ['src/{pages,components/{common,journal,layout,write}}/**/*.{ts,tsx}'],
    ignores: ['src/components/common/icons.tsx', 'src/pages/flowerDemo/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        NO_DEFAULT_EXPORT,
        ONE_COMPONENT_PER_FILE,
        NO_INLINE_SVG,
        ...NO_RAW_COLOR,
      ],
    },
  },
  {
    // 새 화면으로 바뀔 파일만 예외다. 여기에 파일을 더하지 않는다.
    files: ['src/pages/home/AddGroupPage.tsx'],
    rules: { complexity: 'off' },
  },
  ...FOLDER_BANS.map((ban) => ({
    files: [`src/${ban.folder}/**/*.{ts,tsx}`],
    rules: { 'no-restricted-imports': ['error', { patterns: [banFolders(ban)] }] },
  })),
  {
    files: ['src/components/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [COMPONENTS_BAN] }] },
  },
  {
    files: ['src/components/**/*.{ts,tsx}'],
    ignores: FILES_USING_STORAGE,
    rules: {
      'no-restricted-imports': ['error', { patterns: [COMPONENTS_BAN, NO_STORAGE_IN_SCREENS] }],
    },
  },
  {
    files: ['src/pages/**/*.{ts,tsx}'],
    ignores: FILES_USING_STORAGE,
    rules: { 'no-restricted-imports': ['error', { patterns: [NO_STORAGE_IN_SCREENS] }] },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: FILES_USING_OLD_DESIGN,
    plugins: { design: { rules: { 'new-design-only': newDesignOnly } } },
    rules: { 'design/new-design-only': 'error' },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/storage/**', 'src/api/**'],
    rules: banGlobals(
      ['localStorage', 'sessionStorage', 'fetch'],
      `${USE_API} 폰에만 저장하는 값은 src/storage에 두세요.`,
    ),
  },
  { files: ['src/storage/**/*.ts'], rules: banGlobals(['fetch'], USE_API) },
  {
    files: ['src/api/**/*.ts'],
    rules: banGlobals(['localStorage', 'sessionStorage'], USE_STORAGE),
  },
])
