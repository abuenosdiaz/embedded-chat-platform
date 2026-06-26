# Embedded Chat Platform

New architecture for the embedded chat widget: `client -> litellm -> langflow`.

This is a separate, leaner repo from [PREAA](https://github.com/hicsail/PREAA) — it
only runs the services this architecture needs, instead of PREAA's full stack
(LibreChat, RagFlow, n8n, Open WebUI, etc).

## Ownership

- **Ariel** — embedded chat widget experience (`packages/dashboard` today, the
  widget itself next)
- **Anurag** — backend services (LiteLLM, LangFlow, Langfuse, Keycloak)

## Structure

```
deploy/                  # docker-compose stack: litellm, langflow, langfuse, keycloak
  docker-compose.yml
  config/                # env samples + litellm.yaml (copy .sample -> real file, fill in secrets)
  postgres-init/         # creates the langflow/litellm databases on first boot
packages/
  dashboard/              # Next.js embedded chat config dashboard (NextAuth + Keycloak)
```

## Getting started

1. Copy the env samples and fill in real secrets:

   ```bash
   cd deploy/config
   for f in .env.*.sample; do cp "$f" "${f%.sample}"; done
   ```

   At minimum, set real passwords/keys in `.env.psql`, `.env.redis`, `.env.minio`,
   `.env.clickhouse`, `.env.litellm`, `.env.langfuse`, `.env.keycloak`, and point
   `.env.litellm` / `.env.langflow`'s `DATABASE_URL` passwords at the same one
   you set in `.env.psql`.

2. Start the backend stack:

   ```bash
   cd deploy
   docker compose up -d
   ```

   - LangFlow: http://localhost:7860
   - LiteLLM: http://localhost:4000
   - Langfuse: http://localhost:3000
   - Keycloak: http://localhost:8080 (admin console, `start-dev` mode — not
     production-hardened yet)

3. Run the dashboard:

   ```bash
   cd packages/dashboard
   cp .env.sample .env.local   # fill in Keycloak client id/secret once configured
   npm install
   npm run dev
   ```

   Dashboard runs at http://localhost:3000 by default — change the port or
   Langfuse's port if you run both at once.

## Known follow-ups

- `deploy/config/litellm.yaml` does not yet wire LiteLLM's `custom_provider_map`
  to LangFlow. PREAA does this via `packages/litellm/custom/langflow_handler.py`,
  but that handler depends on a separate "helper backend" service for model ->
  flow mapping that isn't part of this stack. Anurag to decide how routing
  should work here before porting that handler over.
- Keycloak runs in `start-dev` mode with an ephemeral dev database — fine for
  getting started, not for anything beyond local dev.
- `packages/dashboard` is currently just the NextAuth/Keycloak-authenticated
  shell. Widget config screens (allowed origins, LiteLLM keys, LangFlow flow
  selection) still need to be built.
