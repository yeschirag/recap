# Dependency reasons

Verified against package metadata and official documentation on 2026-12-03. Exact versions live in package manifests and `pnpm-lock.yaml`. Include the applicable reason in future PR descriptions.

| Package                                                                                              | Reason                                                                                                                |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `react`, `react-dom`                                                                                 | Required React 19 web runtime                                                                                         |
| `vite`, `@vitejs/plugin-react`                                                                       | Required Vite development server, React transforms and static build                                                   |
| `express`                                                                                            | Required Express 5 HTTP API                                                                                           |
| `zod`                                                                                                | Validate environment settings and shared API contracts                                                                |
| `pino`                                                                                               | Structured logs with deliberate omission of private request content                                                   |
| `drizzle-orm`, `drizzle-kit`                                                                         | Required typed database schema and versioned migrations                                                               |
| `pg`                                                                                                 | Postgres driver used by Drizzle migrations and later repositories                                                     |
| `typescript`                                                                                         | Strict TypeScript typechecking and Node package compilation; 6.0.3 is within typescript-eslint's supported peer range |
| `tsx`                                                                                                | Load TypeScript source during Node watch mode                                                                         |
| `vitest`                                                                                             | Required unit and integration test runner                                                                             |
| `supertest`                                                                                          | Exercise the real Express HTTP boundary without fixed test ports                                                      |
| `eslint`, `@eslint/js`, `typescript-eslint`, `globals`                                               | Shared lint rules for TypeScript, Node and browser modules                                                            |
| `prettier`, `eslint-config-prettier`                                                                 | Formatting and removal of conflicting lint rules                                                                      |
| `@types/node`, `@types/express`, `@types/react`, `@types/react-dom`, `@types/pg`, `@types/supertest` | Type declarations for packages that need them                                                                         |

The empty app does not need routing, state management, Tailwind, shadcn/ui or animation libraries yet. Add the prescribed stack when its first feature needs it. `pg-boss` starts with the ingestion worker in Phase 2. Placeholder AI/RAG/client packages carry no invented pipeline implementation.

Drizzle Kit currently pulls deprecated `@esbuild-kit/core-utils` and `@esbuild-kit/esm-loader` transitively. Installation succeeds; do not change the required migration stack solely to suppress upstream deprecation notices.

## Official references

Phase 1 additions: `@supabase/supabase-js` verifies API identities and provides browser PKCE OAuth; `react-router` supplies browser navigation; `@tanstack/react-query` manages catalog/profile requests and mutation refresh; `zustand` holds program/semester UI filters; `tailwindcss` and `@tailwindcss/vite` supply the prescribed styling integration. `@fontsource/lora` and `@fontsource/dm-sans` self-host the typefaces chosen for the owner's approved study-desk direction. API dev dependencies `pg`, its types and Drizzle support real database/Auth integration tests. Versions are exact in the manifests and lockfile. Supabase CLI 2.120.0 remains an external local tool and CI installs that exact version.

- [pnpm workspaces](https://pnpm.io/workspaces/)
- [Vite setup](https://vite.dev/guide/)
- [Express error handling](https://expressjs.com/en/guide/error-handling.html)
- [Zod schemas](https://zod.dev/api)
- [Pino API](https://github.com/pinojs/pino/blob/main/docs/api.md)
- [Vitest setup](https://vitest.dev/guide/)
- [Drizzle generation](https://orm.drizzle.team/docs/drizzle-kit-generate) and [migration](https://orm.drizzle.team/docs/drizzle-kit-migrate)
