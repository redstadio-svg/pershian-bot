# Persian Bot — Architecture inventory & reconstruction status

**Product:** Persian Bot — *The Intelligence of an Empire*  
**This document describes the checked-in code, not a promise that unimplemented modules already exist.**

## Current baseline and scope

The starting point is the public CopilotKit OpenBot source snapshot at commit `0586b981e2ac927d061b22f443faf14c16f3139a` (2026-12-10). This checkout contains the web client, API contracts/generated clients, native/mobile clients, agent adapters, deployment configuration and tests. It does **not** contain the implementation source for the main API server: `docker-compose.yml` runs that from the separately published `ghcr.io/copilotkit/openbot` container image. Consequently, new server-side persistence, migrations, tenant enforcement and provider routing cannot responsibly be claimed as implemented by editing this checkout alone.

## Repository map

| Area | Observed responsibility |
| --- | --- |
| `app/` | React 19 + TypeScript SPA; Vite, TanStack Router/Query, shadcn/Tailwind; route tree, chat, Bots, admin/settings, memory, routines, approvals, artifacts, integrations. |
| `api/openapi/` | 37 source YAML documents for the versioned `/api/v2` contract; `common.yaml` composes the spec. `app/src/lib/api/generated/` contains generated TypeScript models and clients. |
| `api/asyncapi.yaml` | WebSocket/event contract used by live conversations and related UI features. |
| `shared/` | Shared TypeScript contracts, helpers and tests used across workspace packages. |
| `agent-*` | 16 independently packaged TypeScript/Python agent adapters and harnesses (for example LangGraph, Mastra, OpenAI Agents, CrewAI, PydanticAI, Strands, Claude SDK and Google ADK). |
| `management-agent/` | Management/installation agent source and tests. |
| `extension/` | Browser extension (TypeScript/React) and extension build/test tooling. |
| `mobile/` | Expo/React Native client, generated API client and mobile-specific UI/auth. |
| `desktop/` | Tauri desktop shell (Rust) plus TypeScript UI/setup/build support. |
| `docker-compose.yml`, `scripts/` | Local deployment topology, startup, test and build orchestration. Backend roles, PostgreSQL (`pgvector`), artifact storage and isolated agent containers are described here; the server image is external to this source tree. |
| `tokens/` | Canonical app color-token source and generators for the web app, native desktop first paint, mobile and artifact CSS. |
| `examples/` | Sample tenant packages and example integrations. |

## Runtime, languages and build

- Root package declares **Bun 1.4.3** and a Bun workspace; production frontend uses Vite. `node_modules/` is generated and excluded from version control.
- Languages observed: TypeScript/TSX, Python, Rust, JavaScript, CSS, YAML, shell, and supporting JSON/TOML/HTML.
- App: React 19, TanStack Router and Query, Tailwind CSS 4, Vite 7, Zod, CopilotKit React/AG-UI, Recharts, Streamdown and generated API clients.
- Native: Tauri/Rust desktop; Expo/React Native mobile. Extension is browser-extension TypeScript.
- Local compose declares PostgreSQL 17 with pgvector, versioned S3-compatible object storage, the externally shipped API/server image and separate agent/computer/supervisor roles.
- Build/test entrypoints are in the root `package.json`: `bun run dev`, `bun run build`, `bun test`, `bun run typecheck`, `bun run api:lint`, and `bun run tokens:generate`.

## Existing product capabilities worth preserving

The route tree has **167** TSX route files. Existing app packages/tests cover chat/conversations, Bot roster/profile/setup, attachments, artifacts, tool/integration connections, memory, routines/schedules, approvals, audit/activity, organizations/people/invitations, usage, admin, desktop handoff and onboarding. The OpenAPI surface is organization-scoped and includes identity, Bots, conversations, connections, approvals, schedules, files/artifacts, audit and other operations. The checked-in suite includes approximately 1,200 app tests, shared contract tests, API-spec tests and agent/client tests; exact test selection varies by Bun filters.

The OpenAPI contract describes cookie-backed web sessions (`better-auth.session_token`) and OAuth 2.1 Authorization Code + PKCE clients for desktop/mobile/CLI. Organization-scoped APIs and existing permission contracts should be retained until a deliberate compatibility plan is in place.

## Important architecture boundary / missing source

`docker-compose.yml` and the published OpenAPI contract are the available evidence for the core API service. The API server implementation, its database models and migration files are not in this checkout; Compose pulls them from `ghcr.io/copilotkit/openbot`. Compose config includes Postgres and object storage, but that is not a substitute for the server source. The existing `api/openapi/` files describe the HTTP surface, not a database schema or executable server implementation.

Therefore the following are **not implemented or independently verified here yet**: Persian Bot-owned tenant/database migrations and authorization services; provider credential vault/routing/fallback; new Bot Group collaboration modes; an independent external-agent registry; durable workflow engine; Persian Bot marketplace; full Persian/English localization; and Python/TypeScript SDKs for a new Persian Bot API. Existing OpenBot analogues, where present, remain tied to the external API image and are not evidence those new Persian Bot requirements have been met.

## Work completed in this reconstruction increment

1. Set the configurable default product name to **Persian Bot**, while retaining the original tenant ID `openbot` to avoid silently changing tenant identity in existing installations.
2. Created an original, vector winged-rosette mark and made the app sidebar's home button use it. Generated the browser/PWA icon set and an original social preview image.
3. Updated HTML title, description, Open Graph metadata, boot failure branding, PWA manifest, desktop display name, mobile app display name and browser Recorder display strings. Existing package/bundle IDs, extension permissions and protocol identifiers remain unchanged.
4. Established an accessible palette in the canonical token source: parchment light mode; obsidian surfaces, warm text, antique-gold primary actions and turquoise accents in dark mode. Regenerated app, desktop, mobile and artifact token copies instead of hand-diverging generated files.
5. Added the Vazirmatn variable font as a Persian-capable fallback after Figtree; this enables suitable glyph fallback but **does not** itself translate UI strings or implement RTL layouts.
6. Replaced the web app/PWA icon files and social preview with the original vector emblem. Native desktop/mobile icon artwork and the rest of the product's illustrations have not yet been reconstructed.
7. Updated palette and brand tests to check the new identity and neutral/accent roles while keeping contrast, status and color-vision chart tests.

## Compatibility decisions

- Keep technical package IDs such as `@openbot/*`, existing storage keys, API version/path, OAuth client IDs, Compose project/service identifiers, generated API types, tenant ID, and native app identifiers intact for now. They are referenced by clients, migrations, installation tooling and deployed images; mass-renaming would break compatibility without adding Persian Bot-owned replacements.
- Keep existing application routes and API contracts available. The initial product identity changes do not remove the capabilities already shipped by the baseline.
- Do not create mock production counts, pretend external agents/providers are connected, or imply API-key handling is implemented merely because the UI branding changed.

## Next engineering increments

1. Bring the API-server source into this development workspace (or create and own a Persian Bot modular-monolith service with explicit migration/auth boundaries) before changing persistence or tenant enforcement.
2. Specify compatibility/migration and data-export strategy; make tenant ownership explicit in backend authorization and every data-access query.
3. Implement provider vault/adapters and discovery with server-only credentials, then cover provider failure/fallback/rate-limit paths with test doubles.
4. Implement versioned Bot configuration and a persisted Bot Group domain; add bounded/cancellable manager-led and collaborative runs.
5. Implement external-agent credentials/scopes and MCP/API contracts; then workflows, memory/tool isolation, marketplace manifests and usage accounting.
6. Migrate the React UI incrementally, implement real i18n/RTL and keep all dashboard data sourced from authorized APIs.
7. Add an owned versioned API plus TypeScript/Python SDKs and integration/security tests. Reassess identifiers only after migration and interoperability plans exist.

## Local verification notes

- Installed the workspace dependencies with Bun 1.4.3 and regenerated canonical scheme outputs via `bun run tokens:generate`.
- Passing targeted tests: token suite (249 tests), Persian Bot brand tests (3 tests), Recorder/browser client tests (25 tests), and extension manifest/page tests (32 tests). The app Recorder test emitted existing React `act(...)` warnings, but all assertions passed.
- Biome check passed on the edited TypeScript/TSX/JSON files.
- **Production app build and full TypeScript project check are not verified.** Vite production build was terminated by `SIGKILL` during transform; TypeScript project check exhausted the sandbox's Node heap at 3 GB. The environment has about 4 GB RAM. These are environment/resource failures, not a successful production-build claim; rerun both on a larger-memory development host.
- The API/backend and desktop/mobile end-to-end behavior have not been run. The main server image is external, Docker is unavailable in this sandbox, and no real provider credentials are included.

Running the full product additionally requires Docker and configured local/managed AI services; no external credentials are checked in.
