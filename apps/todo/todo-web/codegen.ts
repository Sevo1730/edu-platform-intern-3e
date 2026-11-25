import type { CodegenConfig } from '@graphql-codegen/cli';

// GraphQL codegen for the todo-web Next.js app.
//
// Convention:
//   - Every `.graphql` operation lives under a page's `_graphql/` folder,
//     e.g. `src/app/todo/_graphql/queries/get-todos.graphql`.
//   - All operations are compiled into ONE output module:
//       `src/generated/graphql.ts`
//   - A TS path alias `@generated/*` points to `src/generated/`, so any
//     component imports hooks/documents from a single place:
//
//       'use client';
//       import { useGetTodosQuery, useAddTodoMutation } from '@generated/graphql';
//
// The underscore prefix (`_graphql`, `_features`, `_components`, `_providers`)
// marks those folders as private/non-routable under the Next.js App Router.
//
// Schema is introspected from the deployed todo-service endpoint — no local
// server needed.
//
// Run via: `npx nx run todo-web:codegen`
const config: CodegenConfig = {
  overwrite: true,
  schema: 'https://todo-service.elbeg.workers.dev/api/graphql',
  documents: ['apps/todo/todo-web/src/**/*.graphql'],
  generates: {
    'apps/todo/todo-web/src/generated/graphql.ts': {
      plugins: ['typescript', 'typescript-operations', 'typescript-react-apollo'],
      config: {
        withHooks: true,
        withComponent: false,
        withHOC: false,
      },
    },
  },
};

export default config;
