import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: [
    'src/schemas/base.ts',
    'src/schemas/user.ts',
    'src/schemas/learning-profile.ts',
    'src/schemas/problem.ts',
    'src/schemas/problem-attempt.ts',
    'src/schemas/test.ts',
    'src/schemas/roadmap.ts',
    'src/schemas/history.ts',
  ],
  generates: {
    'src/generated/index.ts': {
      plugins: ['typescript', 'typescript-resolvers'],
      config: {
        makeResolverTypeCallable: true,
        maybeValue: 'T | null',
      },
    },
  },
};

export default config;
