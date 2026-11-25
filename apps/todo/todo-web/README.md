# todo-web

The Next.js frontend for the Todo app. Talks to the deployed `todo-service` GraphQL endpoint, generates typed React hooks from `.graphql` files, and wires everything through Apollo Client.

**Endpoint it talks to:** `https://todo-service.elbeg.workers.dev/api/graphql`

Your goal as a student: understand how a `.graphql` file becomes a typed React hook, how Apollo runs that hook against the server, and how loading / mutation / cache-invalidation patterns hang together.

---

## 1. The Big Picture

```
  foo.graphql                            (1) You write an operation
      │
      │   npx nx run todo-web:codegen
      ▼
  src/generated/graphql.ts               (2) Codegen introspects the live
      │                                      schema and compiles every
      │                                      .graphql file into one module
      │                                      full of typed hooks.
      ▼
  useFooQuery() / useFooMutation()       (3) You import by name:
      │                                        import { useFooQuery } from '@generated/graphql'
      │
      │   ← runs inside a React component, inside <ApolloProvider>
      ▼
  Apollo Client                          (4) Sends HTTP POST to the endpoint,
      │                                      caches the result, gives your
      │                                      component `{ data, loading, error }`.
      ▼
  todo-service (Cloudflare Worker)       (5) The GraphQL server answers.
```

Three files, three layers, one round trip per operation.

---

## 2. Stack at a Glance

| Layer        | Choice                                          |
| ------------ | ----------------------------------------------- |
| Framework    | Next.js 16 (App Router, React 19)               |
| GraphQL      | Apollo Client 3 (`@apollo/client`)              |
| Codegen      | GraphQL Code Generator (`@graphql-codegen/cli`) |
| Codegen output | `typescript` + `typescript-operations` + `typescript-react-apollo` plugins → one file with hooks |
| Monorepo     | NX                                              |

---

## 3. Folder Layout

The convention is **underscore-prefixed private folders**, co-located with the page that uses them. Next.js treats `_foo/` folders as non-routable — safe to put implementation details next to a route.

```
apps/todo/todo-web/
├── codegen.ts                              # codegen config (schema URL, scan globs, output)
├── project.json                            # NX targets (serve / build / lint / codegen)
├── tsconfig.json                           # has path aliases @/* and @generated/*
│
└── src/
    ├── _providers/
    │   └── apollo-provider.tsx             # 'use client' wrapper around <ApolloProvider>
    │
    ├── lib/
    │   └── apollo-client.ts                # makeApolloClient() factory + GRAPHQL_ENDPOINT
    │
    ├── generated/
    │   └── graphql.ts                      # ⚡ OUTPUT of codegen — do not edit
    │                                        # (gitignored — rebuilt by `nx run todo-web:codegen`)
    │
    └── app/
        ├── layout.tsx                      # mounts <ApolloClientProvider>
        ├── page.tsx                        # landing page
        └── todo/                           # /todo route
            ├── page.tsx                    # composes features
            ├── _graphql/                   # all GraphQL ops for this page
            │   ├── queries/
            │   │   ├── get-todos.graphql
            │   │   └── get-users.graphql
            │   └── mutations/
            │       ├── add-todo.graphql
            │       ├── toggle-todo.graphql
            │       └── delete-todo.graphql
            ├── _features/                  # feature components (fetch + compose UI)
            │   ├── todo-list.tsx
            │   └── add-todo-form.tsx
            └── _components/                # dumb/presentational UI
                └── todo-item.tsx
```

### Why this split matters

| Folder          | Lives in                         | Rule                                                                |
| --------------- | -------------------------------- | ------------------------------------------------------------------- |
| `_graphql/`     | each route that owns operations  | One `.graphql` file per operation. Nothing else.                    |
| `_features/`    | each route                       | Calls hooks from `@generated/graphql`, orchestrates UI state/events. Contains `'use client'`. |
| `_components/`  | each route                       | Pure props-in → JSX-out. No data fetching, no mutations.            |
| `_providers/`   | `src/` (shared)                  | Cross-route providers (Apollo, theme, etc.).                        |
| `lib/`          | `src/` (shared)                  | Cross-route non-UI helpers.                                         |
| `generated/`    | `src/` (shared)                  | Machine-written. Never edit by hand. Never commit.                  |

---

## 4. The Codegen Pipeline

`codegen.ts` at the app root is the whole configuration.

```ts
const config: CodegenConfig = {
  overwrite: true,
  schema: 'https://todo-service.elbeg.workers.dev/api/graphql',   // ← introspects the LIVE API
  documents: ['apps/todo/todo-web/src/**/*.graphql'],             // ← every .graphql under src
  generates: {
    'apps/todo/todo-web/src/generated/graphql.ts': {
      plugins: ['typescript', 'typescript-operations', 'typescript-react-apollo'],
      config: { withHooks: true, withComponent: false, withHOC: false },
    },
  },
};
```

What each plugin does:

| Plugin                        | What it emits                                                        |
| ----------------------------- | -------------------------------------------------------------------- |
| `typescript`                  | Base schema types: `Todo`, `User`, `MutationAddTodoArgs`, scalars.   |
| `typescript-operations`       | Per-operation types: `GetTodosQuery`, `GetTodosQueryVariables`, `AddTodoMutation`. |
| `typescript-react-apollo`     | Per-operation React hooks: `useGetTodosQuery()`, `useAddTodoMutation()`, plus `GetTodosDocument` for manual use. |

Everything lands in one file: `src/generated/graphql.ts`. The TS path alias `@generated/*` → `./src/generated/*` (see `tsconfig.json`) lets every component import from `@generated/graphql` regardless of where it lives.

### Run it

```bash
npx nx run todo-web:codegen
```

You should run it:

- After editing any `.graphql` file.
- After the backend schema changes (new field, new mutation, etc.).
- After pulling main, as a just-in-case.

The output is gitignored — CI/teammates rebuild locally.

---

## 5. Apollo Provider — how useQuery reaches the network

`src/_providers/apollo-provider.tsx` is mounted once in `src/app/layout.tsx`:

```tsx
// layout.tsx
import { ApolloClientProvider } from '@/_providers/apollo-provider';

<body>
  <ApolloClientProvider>{children}</ApolloClientProvider>
</body>
```

The provider itself is a thin `'use client'` wrapper:

```tsx
'use client';
import { ApolloProvider } from '@apollo/client';
import { useMemo } from 'react';
import { makeApolloClient } from '@/lib/apollo-client';

export const ApolloClientProvider = ({ children }) => {
  const client = useMemo(() => makeApolloClient(), []);
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
};
```

The client:

```ts
// src/lib/apollo-client.ts
export const GRAPHQL_ENDPOINT = 'https://todo-service.elbeg.workers.dev/api/graphql';

export const makeApolloClient = () =>
  new ApolloClient({
    link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
    cache: new InMemoryCache(),
  });
```

Once the provider is mounted, every `useXxxQuery()` / `useXxxMutation()` hook from `@generated/graphql` finds this client through React context and uses it automatically.

---

## 6. Writing a Query — from `.graphql` to UI

Let's trace `GetTodos` end to end.

### 6.1 The operation

`src/app/todo/_graphql/queries/get-todos.graphql`:

```graphql
query GetTodos {
  todos {
    id
    title
    completed
    userId
  }
}
```

Rules:

- One operation per file.
- The **operation name** (`GetTodos`) determines the generated hook name (`useGetTodosQuery`).
- Only select the fields the UI actually uses — keeps payloads small.

### 6.2 Run codegen

```bash
npx nx run todo-web:codegen
```

`src/generated/graphql.ts` now exports:

- `GetTodosDocument` — the parsed document (needed for `refetchQueries`, manual cache work).
- `GetTodosQuery` — the typed response shape.
- `GetTodosQueryVariables` — typed variables (empty for this query).
- `useGetTodosQuery(options?)` — the hook.

### 6.3 Consume in a feature component

`src/app/todo/_features/todo-list.tsx`:

```tsx
'use client';
import { useGetTodosQuery } from '@generated/graphql';

export const TodoList = () => {
  const { data, loading, error } = useGetTodosQuery();

  if (loading) return <p>loading todos…</p>;
  if (error)   return <p>error: {error.message}</p>;

  return (
    <ul>
      {data?.todos.map((t) => <li key={t.id}>{t.title}</li>)}
    </ul>
  );
};
```

`data.todos` is fully typed as `{ id: string; title: string; completed: boolean; userId: string }[]`. Hover it in your editor — no manual types needed.

### 6.4 What the three return values mean

| Field     | State                                                                    |
| --------- | ------------------------------------------------------------------------ |
| `loading` | `true` on the first request, `false` afterwards (also `true` during refetches if you opt-in). |
| `error`   | An `ApolloError` — network failure, GraphQL errors, or both.              |
| `data`    | The typed payload. `undefined` while loading, then the server response.  |

Render in that order: `loading` → `error` → `data`. Returning early on loading/error keeps the happy path clean.

---

## 7. Writing a Mutation — and keeping the UI in sync

`src/app/todo/_graphql/mutations/add-todo.graphql`:

```graphql
mutation AddTodo($title: String!, $userId: ID!) {
  addTodo(title: $title, userId: $userId) {
    id
    title
    completed
    userId
  }
}
```

Consumed by `src/app/todo/_features/add-todo-form.tsx`:

```tsx
'use client';
import { useAddTodoMutation, GetTodosDocument } from '@generated/graphql';

const [addTodo, { loading: submitting, error }] = useAddTodoMutation({
  refetchQueries: [{ query: GetTodosDocument }],    // ← re-run GetTodos on success
  onCompleted:    () => setTitle(''),                // ← reset the form
});

// trigger:
addTodo({ variables: { title, userId } });
```

### Return shape

`useAddTodoMutation` returns a tuple:

```ts
const [mutate, { loading, error, data, called, reset }] = useAddTodoMutation();
```

- `mutate` — the function you call with `{ variables }`.
- `loading` — `true` while the mutation is in flight.
- `error`   — set if the mutation failed.
- `data`    — the typed response after success.

### Three cache-sync strategies — pick the right one

| Strategy                                   | When to use                                                         |
| ------------------------------------------ | ------------------------------------------------------------------- |
| `refetchQueries: [{ query: GetTodosDocument }]` | You don't care about UX fine-tuning. Simple + correct.          |
| `update(cache, { data })`                  | You want instant UI without a re-fetch. Write to the cache by hand. |
| `optimisticResponse`                       | You want the UI to show the change *before* the server replies.     |

For teaching purposes we use `refetchQueries` everywhere in the current code. Once you understand it, try rewriting `toggle-todo` with `update(cache, ...)` — it's a great exercise.

---

## 8. Handling Loading / Error / Disabled States

Consistent pattern used across features:

```tsx
const { data, loading, error } = useGetTodosQuery();
const [mutate, { loading: mutating }] = useSomeMutation();

if (loading) return <Spinner />;
if (error)   return <ErrorBox message={error.message} />;

const busy = mutating; // disable buttons while a mutation is in flight
```

This prevents double-clicks, flicker, and unhandled server errors.

---

## 9. Commands

Run from the monorepo root:

```bash
npx nx run todo-web:<target>
```

| Target    | What it does                                                                            |
| --------- | --------------------------------------------------------------------------------------- |
| `serve`   | Dev server on `http://localhost:3002`. HMR on code and `.graphql` changes.              |
| `build`   | Production build via `@nx/next:build`.                                                  |
| `lint`    | ESLint over `**/*.{ts,tsx}`.                                                            |
| `codegen` | Introspect `todo-service` schema + compile all `.graphql` into `src/generated/graphql.ts`. |

### Typical workflow

```bash
npm install                                # first time only
npx nx run todo-web:codegen                # must run before `serve` (imports resolve)
npx nx run todo-web:serve                  # open http://localhost:3002/todo
```

> If you see `Cannot find module '@generated/graphql'`, you haven't run codegen yet.

---

## 10. Common Workflows

### Add a new query

1. Create `src/app/<route>/_graphql/queries/my-thing.graphql` with a `query MyThing { … }` block.
2. `npx nx run todo-web:codegen`.
3. Import and use:
   ```tsx
   import { useMyThingQuery } from '@generated/graphql';
   const { data, loading } = useMyThingQuery({ variables: { … } });
   ```

### Add a new mutation with automatic list refresh

1. Write the `.graphql` file.
2. Run codegen.
3. Call the hook with `refetchQueries: [{ query: RelatedListDocument }]` so the list updates after the mutation:
   ```tsx
   const [doIt] = useMyMutation({
     refetchQueries: [{ query: GetTodosDocument }],
   });
   ```

### Point at a local `todo-service` instead of prod

Edit two places:

1. `src/lib/apollo-client.ts` — `GRAPHQL_ENDPOINT` → `'http://localhost:3000/api/graphql'`.
2. `codegen.ts` — `schema:` → same local URL.

Start the service first (`nx run todo-service:serve`) then `todo-web:codegen` + `todo-web:serve`.

---

## 11. Troubleshooting

| Symptom                                                    | Likely cause                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------------- |
| `Cannot find module '@generated/graphql'`                  | You haven't run `codegen` yet.                                            |
| `Cannot find name 'useFooQuery'`                           | Your `.graphql` file doesn't have `query Foo { … }` — op name = hook name. |
| Codegen fails with `fetch failed` / schema error           | Endpoint unreachable. Check URL, check Cloudflare deployment is live.     |
| Mutation returns OK but UI doesn't update                  | You didn't `refetchQueries` or update the cache.                          |
| Hook throws `Invariant Violation: could not find "client"` | `<ApolloClientProvider>` isn't mounted above the component tree.          |
| Changed a `.graphql` file, hook still has old types        | Re-run `codegen`. Codegen is not automatic on file save.                  |

---

## 12. What to Try Next (exercises)

1. **Add a `completedAt` field** on `Todo` in `todo-service`, regenerate on both ends, show it in `todo-item.tsx`.
2. **Rewrite `toggle-todo`** to use `update(cache, { data })` instead of `refetchQueries` — the UI should update instantly, no extra network call.
3. **Add `optimisticResponse`** to `delete-todo` so the row disappears before the server responds.
4. **Add pagination**: make `todos` accept `limit` / `offset` on the backend, then paginate in the UI with Apollo's `fetchMore`.
5. **Add a user management page** at `/users` with its own `_graphql/` + `_features/` folders — mirror the todo structure.

If you can do (5) without looking back at this README, you understand the stack.
