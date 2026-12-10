# PERSIAN BOT

## THE INTELLIGENCE OF AN EMPIRE

Persian Bot is the product reconstruction workspace built on a vendored OpenBot source baseline. The first implementation increment establishes the product identity, original emblem, branded color system and updated web/PWA metadata while preserving the existing working client surfaces and compatibility-sensitive IDs.

### Source layout

- [`OpenBot/`](OpenBot/) — application source baseline and existing web, desktop, mobile, extension, agent adapters, API contracts, tests and local deployment configuration.
- [`OpenBot/docs/PERSIAN-BOT-ARCHITECTURE.md`](OpenBot/docs/PERSIAN-BOT-ARCHITECTURE.md) — inspected architecture, what is present, what is not in this source tree, implementation status and next engineering increments.
- [`OpenBot/UPSTREAM.md`](OpenBot/UPSTREAM.md) — provenance and source snapshot details.

### Honest status

This is **not yet** the complete independent platform described in the product brief. The checked-in frontend and API contracts are extensive, but the primary API server implementation and database migrations are delivered by a separate container image in the source baseline. Persian Bot-owned provider routing, Bot Groups, workflows, marketplace, full RTL localization, SDKs and server-side tenant enforcement still need to be implemented and verified. The architecture note distinguishes inherited OpenBot functionality from new Persian Bot work; no mock dashboard metrics or unverified integrations are presented as live.

### Development prerequisites

- Bun 1.4.3 (the workspace package manager)
- Docker with Compose (PostgreSQL, object storage, API and agent containers)
- Local `.env` setup and an AI/Intelligence configuration as described in `OpenBot/.env.example` and the upstream setup docs

For a full local stack, configure `.env` first and then run:

```sh
cd OpenBot
cp .env.example .env
# Fill the required local settings and configure Intelligence/provider access in .env.
bun install
bash scripts/start.sh
```

`scripts/start.sh` starts the local stack and its web app; `bun run dev` is for the frontend alone when a compatible backend is already running. The core backend requires Docker and configured provider/service credentials. This sandbox does not have Docker or production credentials; external services must be configured locally. Do not commit `.env` or secrets.
