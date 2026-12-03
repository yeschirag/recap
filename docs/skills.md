# Project skills

The owner authorized initial skill installation on 2026-12-03. Skills live in `.agents/skills/`; `.agent/skills` is a relative symlink for Antigravity. Each folder keeps its supporting references and license. Automatic discovery depends on the agent; these skills are available on the next turn or by reading the local file.

## Installed sources

| Skills                                                                                                        | Upstream                                                                | Reviewed revision                                                    |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------- |
| writing-plans, executing-plans, test-driven-development, systematic-debugging, verification-before-completion | [obra/superpowers](https://github.com/obra/superpowers)                 | `22f0b463e7a5e579904dd6211a520321035526f7`                           |
| supabase, supabase-postgres-best-practices                                                                    | [supabase/agent-skills](https://github.com/supabase/agent-skills)       | `c9be0e931b7930f7d02126d04774d904c381e7d7`                           |
| impeccable                                                                                                    | [pbakaus/impeccable](https://github.com/pbakaus/impeccable)             | `773cfb9aefdccdb149e725118cd44f83cc9b120f`                           |
| unslop-ui                                                                                                     | [felipebasurto/unslop-ui](https://github.com/felipebasurto/unslop-ui)   | `78cf65d311da128c7f0a9ea25f62731056834251`                           |
| expo-router, expo-data-fetching, expo-native-ui, expo-design-system                                           | [expo/skills](https://github.com/expo/skills)                           | `a857fb5364531d58c6e702b3398acfbf40bbaf4b`                           |
| vercel-react-best-practices                                                                                   | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `5a37a6329fbad3666c3207392a6a7c0110e92efb`                           |
| stop-slop                                                                                                     | [hardikpandya/stop-slop](https://github.com/hardikpandya/stop-slop)     | `8da1f030185bdfe8471220585162991eaeb970e9`                           |
| recap-rag-evals                                                                                               | Owner's original root `SKILL.MD` and reference files                    | Moved without changing quality gates; handwriting filename corrected |

The setup-checklist skills are present. Existing user skills include animate, design-taste-frontend, find-skills, playwright-skill and the UI-focused unslop. `stop-slop` covers prose because that installed unslop does not.

Use the routing table in `AGENTS.md`. Installing a skill does not load it for every task. Later skills may name additional supporting skills; inspect those dependencies when the relevant task starts. The Impeccable skill is installed; design initialization, hooks and runtime checks have not been run because there is no product UI task yet.

## Phase 0 use and precedence

Loaded writing-plans, executing-plans, test-driven-development, systematic-debugging, verification-before-completion, supabase, supabase-postgres-best-practices, stop-slop, unslop-ui and vercel-react-best-practices. Used the built-in skill-installer for reviewed, pinned source downloads. Read recap-rag-evals while relocating it; no retrieval implementation or golden cases changed.

- The owner authorized implementation, so no additional plan-approval prompt was needed.
- The owner requested a shared `project.md` ledger. It retains decisions and verification rather than deleting temporary bookkeeping after a phase.
- The repository had no initial commit, so bootstrap stays in the shared workspace. Future work can use isolated branches/worktrees after a base exists.
- The Supabase skill suggests direct SQL iteration. The project's Drizzle-only rule takes precedence; extension activation uses a generated Drizzle custom migration.
- The React skill includes Next.js-specific advice. Recap uses Vite, so that advice does not apply.
- The eval skill asks for at least 40 golden cases while Phase 3 tasks say 30+. The task-list requirement takes precedence; flag the difference at Phase 3 planning rather than changing gates here.

No global skill installation was overwritten. Future updates or removals need owner authorization.
