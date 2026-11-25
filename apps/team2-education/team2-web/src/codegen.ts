import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/api/graphql',
  documents: [
    'src/**/*.graphql',
    'src/app/courses/**/*.{ts,tsx}',
    'src/app/(teacher)/**/*.{ts,tsx}',
    'src/app/(student)/**/*.{ts,tsx}',
  ],
  ignoreNoDocuments: true,
  generates: {
    'src/lib/graphql/__generated__/': {
      preset: 'client',
      presetConfig: {
        gqlTagName: 'gql',
        fragmentMasking: false,
      },
      plugins: [],
    },
    'src/lib/graphql/__generated__/types.ts': {
      plugins: ['typescript', 'typescript-operations'],
      config: {
        avoidOptionals: true,
        skipTypename: false,
        enumsAsTypes: true,
      },
    },
  },
  hooks: {
    afterAllFileWrite: ['prettier --write'],
  },
};

export default config;
