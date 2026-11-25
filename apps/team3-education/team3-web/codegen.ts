import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,

  // use YOUR backend (local or deployed)
  schema: 'http://localhost:3000/api/graphql',

  // ONLY your app files
  documents: ['apps/team3-education/team3-web/src/**/*.graphql'],

  generates: {
    'apps/team3-education/team3-web/src/generated/graphql.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typescript-react-apollo',
      ],
      config: {
        withHooks: true,
        withComponent: false,
        withHOC: false,
      },
    },
  },
};

export default config;
