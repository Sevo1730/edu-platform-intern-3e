import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: 'apps/example/server/src/schemas',
  generates: {
    'apps/example/server/src/generated/index.ts': {
      plugins: ['typescript', 'typescript-resolvers'],
      config: {
        makeResolverTypeCallable: true,
        maybeValue: 'T',
      },
    },
  },
};

export default config;
