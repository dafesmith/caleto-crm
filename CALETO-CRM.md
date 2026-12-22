# Caleto CRM

Caleto CRM is Twenty (twenty.com), the open-source CRM, with Caleto's name, logo and colours.
It is based on Twenty, AGPLv3 (see `NOTICE` and `LICENSE`).

Status: evaluation and local rebrand only. Nothing is deployed, nothing was bought.
Branch: `caleto-crm` on https://github.com/dafesmith/caleto-crm

---

## 1. Short answers

| Question | Answer |
| --- | --- |
| Can one install hold many agencies? | Yes, but only **5 workspaces** (5 agencies, or 4 plus Caleto) without Twenty's paid Organization key. |
| Does each agency get its own login and data? | Yes. Each workspace has its own members, roles and data. |
| Memory needed to run it? | 2 GB is the minimum. Plan **4 GB** for Caleto plus a few agencies, **8 GB** if many people sync email and calendars. Building the image needs a machine with **16 GB**. |
| Do we need the MCP? | **No.** Nice to have for staff who use Claude with the CRM. |
| Do we need the SDK (apps)? | **No.** Only if we later build custom features inside the CRM. |
| Do we need the API? | **Not to start.** A built-in workflow with a webhook trigger can take caleto.com form entries and Caleto Track events. Use the API later for two-way sync. |
| Did it run on this Mac? | **Yes**, run directly on the Mac (not Docker, which had stopped after the disk filled). Full flow tested; see section 6. |
| Should we offer it to clients? | Worth a **small pilot** (Caleto plus 1 or 2 agencies). See section 9. |

---

## 2. What changed

All brand values are in one file: **`packages/twenty-shared/src/constants/Brand.ts`**
(name, product name, website, terms and privacy links, email sender name, email logo, colours, fonts, source-code link).
Change a value there and rebuild; the web app, server and emails all read from it.

| Area | Change |
| --- | --- |
| Name | Shows "Caleto" / "Caleto CRM": browser tab title, sign-in page ("Welcome to Caleto CRM"), 404 page, onboarding, notifications, import screen, AI settings, MCP settings, timeline author. |
| Logo and favicon | New Caleto mark (orange tile with white play arrow, from the Caleto logo). All 125 app icons were redrawn at the same paths. SVG source: `packages/twenty-front/public/images/brand/caleto-mark.svg`. |
| Web app manifest | Generated from the brand file at build time (`vite.config.ts`, `brandPlugin`). |
| Colours | White and clean by default (light mode). Caleto orange `#FF4D18` only as the accent: buttons, links, selected items, logo. Hover `#E8440F`, orange text `#D93A0B` (darker so it reads on white). Applied by `packages/twenty-front/src/modules/ui/theme/utils/getBrandThemeCss.ts`. Users can still switch to dark mode in their settings; the accent stays orange. |
| Fonts | Manrope for the app (Funnel Display is loaded for headings), from Google Fonts, as on caleto.com. |
| Emails | Caleto logo, orange buttons and links, "Join your team on Caleto CRM", sender "Caleto CRM", footer links to caleto.com and the source code, line "Caleto CRM is based on Twenty (AGPLv3)". |
| Links to twenty.com | Sign-in terms and privacy links go to caleto.com/terms and caleto.com/privacy. The default sidebar link goes to caleto.com. The default workspace logo no longer loads from Twenty's site. |
| Licence | `LICENSE` and all copyright notices kept. New `NOTICE` file. |
| Running | `packages/twenty-docker/docker-compose.caleto.yml` builds the Caleto image from this repo and turns telemetry off. |

Things left as "Twenty" on purpose:
- Text that is about Twenty the company: "reviewed by Twenty" (app marketplace), Twenty Cloud privacy, billing, partner codes, the legal DPA page. Saying "Caleto" there would be untrue.
- The `X-Twenty-Webhook-*` header names, code names and the `twenty` CLI. Changing them would break integrations.
- Links to Twenty's documentation (docs.twenty.com). Caleto has no docs of its own yet.
- Translations: changed text shows in English in other languages until it is translated. A few untranslated spots in other languages may still say "Twenty".

To check before going live: caleto.com/terms and caleto.com/privacy must exist, and the email logo should move to caleto.com (it now loads from the GitHub fork).

---

## 3. What is disabled, and the licence

Twenty is mostly AGPLv3. About 980 files carry `/* @license Enterprise */` and fall under Twenty's commercial licence.
We did **not** edit, enable or rebrand any of them. The features they provide:

| Enterprise feature | Where in the code |
| --- | --- |
| Billing, subscriptions, Stripe, credits | `twenty-server/.../core-modules/billing`, `billing-webhook` (off: `IS_BILLING_ENABLED=false`) |
| SSO (SAML / OIDC sign-in) | `core-modules/sso`, front `settings/security/components/sso` |
| Row-level (record-level) permissions | `permissions/internal/rls`, `row-level-permission-predicate`, front `roles/.../rule-conditions` |
| Record sharing, private records, access groups | `permissions/internal/record-share`, `private-record`, `access-group`, `related-record-path` |
| Workflow and view sharing | `permissions/metadata-share` |
| Validation rules | `metadata-modules/validation-rule` |
| Audit logs | `core-modules/event-logs` |
| Usage limits for members, API keys and apps | `core-modules/usage`, `usage-limit` |
| Custom domains | `cloudflare`, `dns-manager`, front `SettingsCustomDomainPage` |
| Email campaign sending domains | `core-modules/emailing-domain` |
| Organization key checks | `core-modules/enterprise`: more than 5 workspaces, custom AI providers above 25 users |
| Signing-key rotation | `core-modules/jwt` (part) |

**Important licence finding (please read):**
Some Enterprise files are part of Twenty's core, not add-ons. The main permission checks
(`permissions/record-permissions-read.service.ts` and others) are Enterprise-licensed, and about 370 normal
files use Enterprise code, including the app's main module and its database layer. So every Twenty install,
including Twenty's own free Docker image, runs some Enterprise-licensed code. It cannot be cut out without
rewriting Twenty.

Twenty's own docs say self-hosting is free (the "Free (Self-Hosted)" plan). But the commercial licence text in
`LICENSE` says Enterprise files "may only be used in production" with a subscription. Before offering this to
clients, **get written confirmation from Twenty (contact@twenty.com) or a lawyer** that the free self-hosted plan
covers us.

AGPLv3 also means: if agencies use our modified version over the web, we must offer them our source code.
The fork is public and the email footer links to it, which covers this.

Other things off by default in production: code steps in workflows and the AI code interpreter
(`LOGIC_FUNCTION_TYPE` and `CODE_INTERPRETER_TYPE` are `DISABLED`), and telemetry (turned off in our compose file).

---

## 4. What Twenty's docs say (notes from reading them)

- **Self-hosting with Docker:** Docker Compose runs 4 containers: `server` (web app and API, port 3000),
  `worker` (background jobs such as email sync), `db` (PostgreSQL 16) and `redis`. Set `SERVER_URL`,
  `ENCRYPTION_KEY` (never lose it, or stored secrets are lost) and a strong `PG_DATABASE_PASSWORD`. Most other settings
  are changed in the app: Settings → Admin Panel → Config. Backups are `pg_dump` from the db container.
  Twenty recommends keeping the instance private (Tailscale, Cloudflare Tunnel or IP allowlists) and opening only
  `/webhooks`, `/s` and `/emailing` to the internet. Upgrade quickly when a security fix ships.
- **Workspaces and multi-workspace:** Default is one workspace per install; the first user becomes server admin
  and sign-ups close. `IS_MULTIWORKSPACE_ENABLED=true` gives each workspace its own subdomain
  (`agency1.crm.caleto.com`) and needs a wildcard DNS record. Only server admins can create workspaces by default.
  Without an Organization key, at most 5 workspaces.
- **Roles and permissions:** Built-in Admin and Member roles. Custom roles (free on self-hosted) control what each
  role can see, edit, delete per object and per field, and which settings it can open. Roles can be given to
  members, API keys and AI agents. Record-level rules are Enterprise.
- **REST and GraphQL API:** Generated per workspace from its own objects, so custom objects get endpoints too.
  Core API (`/rest`, `/graphql`) for records, Metadata API for objects and fields. Auth with an API key
  (Settings → Developers) or OAuth. Limits: 100 requests per minute, 200 records per batch.
- **Webhooks:** Twenty POSTs to your URL whenever any record is created, updated or deleted, signed with HMAC-SHA256.
  This is for sending data **out**. To bring data **in**, use a workflow with a webhook trigger.
- **Workflows:** No-code automations. Triggers: record created/updated/deleted, manual button, schedule, webhook
  (a URL external tools can call), app event. Steps: create/update/find records, send email, HTTP request, code,
  if/else, loop, AI agent, delay, form.
- **Apps (extensibility):** TypeScript packages built with `twenty-sdk` and the `twenty` CLI. They can add objects,
  fields, server logic, UI panels, AI skills and agents, views and menus. The SDK and CLI are MIT-licensed.
- **MCP server:** Built in at `https://<crm-address>/mcp`. Lets Claude, ChatGPT, Cursor and others read and write CRM
  data, with the same permissions as the user or API key. Login by OAuth or API key.
- **OAuth:** For outside apps acting for a user (authorization code with PKCE) or server-to-server (client credentials).

---

## 5. How to run it

You need Docker, and a machine with 16 GB of memory and about 20 GB of free disk to **build** the image
(the web app build alone asks for 8 GB). After that, **running** needs 2 to 4 GB.

```bash
git clone -b caleto-crm https://github.com/dafesmith/caleto-crm.git
cd caleto-crm/packages/twenty-docker
cp .env.example .env
```

Edit `.env`: set `SERVER_URL=http://localhost:3000`, and fill `ENCRYPTION_KEY` (from `openssl rand -base64 32`)
and `PG_DATABASE_PASSWORD` (from `openssl rand -hex 32`). Then:

```bash
docker compose -f docker-compose.yml -f docker-compose.caleto.yml up -d --build
```

Open http://localhost:3000. The first person to sign up becomes the server admin.
Stop it with:

```bash
docker compose -f docker-compose.yml -f docker-compose.caleto.yml down
```

Without Docker (how it was tested): install Postgres and Redis with Homebrew, copy
`packages/twenty-server/.env.example` and `packages/twenty-front/.env.example` to `.env` (never commit them), then
`yarn install`, `npx nx build twenty-shared`, `npx nx database:init twenty-server`, and start
`npx nx start twenty-server`, `npx nx run twenty-server:worker` and `npx nx start twenty-front`.

Tip: building on a laptop is slow. A free GitHub Actions job on the public fork can build the image once and
publish it, so a server only has to download it.

---

## 6. Test results (screenshots in `caleto-shots/`)

Run directly on this Mac (Postgres, Redis, server, worker and web app), not in Docker: Docker Desktop had
stopped after the disk filled and would not answer. Docker was tested later (see "Third try" below). First try: after restarting Docker Desktop twice, it still could not download
base images (pulls hung while the Mac itself reached Docker Hub fine). Port 3000 on this Mac is also taken by
another project, so a local Docker run here needs another port (for example `3200:3000`).

Second try (next day): the image built, but it was the wrong one. The Dockerfile holds several images and,
without naming one, Docker builds the last: an all-in-one demo image that ignores our database and fails at
startup. Fixed: `docker-compose.caleto.yml` now builds `target: twenty`, the production server.

Third try: Docker works. With disk space freed, the production image built (1.8 GB image; the build needs
about 12 GB free while it runs). Database, Redis, server and worker all came up healthy on port 3200.
Screenshots in `caleto-shots/docker/`:

| Step | Result |
| --- | --- |
| Welcome, sign-up, workspace "Caleto" (01 to 03) | Pass. Branded, white with orange. |
| Company, person, deal (04 to 06) | Pass. Linked to each other; caleto.com example text. |
| Move deal New to Meeting (07) | Pass. Column totals update. |
| Task and note on the deal (08, 09) | Pass. Saved and checked in the database. |
| Agency user accepts invite (10, 11) | Pass. Joins "Caleto" and sees the pipeline. |
| Stranger signs up to make a workspace (12) | Blocked: "New workspace setup is disabled". This is the safe default: only the server admin (the first account, Caleto) can create workspaces. |
| Caleto creates workspace "Agency Two" (13) | Pass. Own address `agency-two.localhost`, own data; Agency One and the deal are not visible. |
| Phone size (14) | Pass. |

So in Docker, Caleto creates each agency's workspace and invites the agency's people. To let agencies sign
up on their own, set `IS_WORKSPACE_CREATION_LIMITED_TO_SERVER_ADMINS=false` (not recommended).

| Step | Result |
| --- | --- |
| Welcome and sign-up screens (01, 02) | Pass. White, orange mark, "Welcome to Caleto CRM". |
| Create workspace and profile (03, 04) | Pass, after fixing the grey Twenty logo on these screens. |
| Invite a test agency user (05, 07) | Pass. Invite saved as pending. |
| Add a company, a person, a deal (08 to 12) | Pass, after fixing example text that said twenty.com. |
| Move the deal through the pipeline (13, 14) | Pass. New to Meeting from the deal panel; totals update. |
| Add a task and a note (15, 16) | Pass. Both linked to the company and saved. |
| Agency user accepts the invite (17, 18) | Pass. Signs up from the invite link and sees the shared data. |
| Second agency, own workspace (19, 20) | Pass. |
| Second workspace cannot see the first (21 to 23) | Pass. Its lists and search show none of Caleto Studio's records; opening one by its link gives "This page isn't available". The database keeps each workspace in its own schema. |
| Phone size (24 to 26) | Pass, with one Twenty quirk: the small header buttons overlap for a moment while the page loads. |
| AI settings page (27) | Pass, after renaming the MCP server from "twenty" to "caleto-crm". |
| Google login | Not tested: it needs a Google client, which only the owner can create (section 10). With no Google settings the button is hidden and email and password work. |
| AI chat | Pass, tested later with a key (section 12). |

Fixed during testing:
- Grey Twenty logo on the workspace, profile, import and app-connection screens: now the Caleto mark.
- Blue focus colour after login: the default workspace colour now shows Caleto orange. Workspace admins can
  still pick another colour in settings.
- Manrope font did not load on the local web app: fixed.
- Example text in the Domain, LinkedIn and Email fields said twenty.com: now caleto.com.
- AI settings MCP config said "twenty": now "caleto-crm".

Left as is:
- The ChatGPT "official app" link on the AI settings page opens Twenty's own ChatGPT app. It is meant for
  Twenty's cloud, so it is unlikely to work with crm.caleto.com. Hide it or ignore it.
- The "Book a call" card in getting started still shows Twenty's logo, because that call is with Twenty's team.

Tests: front typecheck and lint pass; the MCP config tests pass.

---

## 7. Giving each client agency its own workspace and login

**Option A, one install for several agencies (recommended to start):**
1. In `.env` set `IS_MULTIWORKSPACE_ENABLED=true` and a domain such as `SERVER_URL=https://crm.caleto.com`.
   Add a wildcard DNS record `*.crm.caleto.com` pointing to the server.
2. Sign in at `app.crm.caleto.com` as the server admin (Caleto).
3. Create a workspace per agency (e.g. `acme.crm.caleto.com`).
4. In that workspace: Settings → Members → Invite. Invite the agency owner with the **Admin** role.
   They invite their own team. Each person has their own login (email and password, or Google/Microsoft).
5. Optional: Settings → Members → Invite → Approved Domains, so anyone with `@acme.com` can join.

Each workspace has its own data, members, roles and settings. Agencies cannot see each other.
Caleto, as server admin, can open the admin panel and impersonate users: tell agencies this.

Limit: 5 workspaces per install without Twenty's paid Organization key. Do not try to remove this limit.

**Option B, one install per agency:** no 5-workspace limit and full separation, but each install needs its own
2 to 4 GB of memory, its own backups and its own upgrades. Costs more and is more work.

---

## 8. Do we need the MCP / SDK / API?

**MCP: No.** The product works without it. It is a nice extra: Caleto staff (or agencies) could ask Claude
"show me new leads this week". It is built in, so there is nothing to build; only turn it on if someone wants it.

**SDK (apps): No.** Only needed to build custom screens or logic inside the CRM. Not needed for any current plan.

**API: Not to start.**
- **caleto.com contact form → CRM:** use a workflow with a **webhook trigger**. The CRM gives a URL; the
  WordPress form plugin sends each entry to it; the workflow creates a Person and an Opportunity. No code.
  Keep that URL secret (anyone with it can add records) and make only `/webhooks` public.
- **Caleto Track (link tool) → CRM:** Caleto Track can send webhooks for clicks, leads and sales. Point them at a
  CRM workflow webhook to log a lead or update a deal. No code.
- **Later, yes:** use the REST API with an API key (limited to a role) if we want two-way sync, for example
  Caleto Track looking up a contact in the CRM, or bulk imports.

---

## 9. Should we offer the CRM to clients?

**Pros**
- No per-user fees for agencies; a strong onboarding gift.
- Fully in Caleto's brand, and it ties into Caleto Track and caleto.com.
- Solid CRM: contacts, companies, deals pipeline, email and calendar sync, tasks, workflows, dashboards,
  AI (with our own AI keys), API, MCP.
- Data stays on servers Caleto controls.

**Cons**
- Caleto becomes the agencies' IT provider: uptime, backups, support questions, password resets.
- Security upgrades are on us, sometimes same-day. A CRM holds sensitive client data.
- Only 5 workspaces per install for free. More needs Twenty's paid key or more installs.
- Licence question (section 3): get Twenty's confirmation before offering it commercially.
- Legal: Caleto would process agencies' customer data, so we need a data processing agreement and privacy terms.
- Server cost: about 4 to 8 GB of memory, plus backups and a domain.
- Keeping up with Twenty: each new Twenty release has to be merged into the fork and rebuilt.
- Some screens still say "Twenty" in non-English languages until translated.

**Suggestion:** pilot with Caleto's own workspace plus 1 or 2 friendly agencies on one install, for 1 to 2 months.
Decide after that, once the licence question is answered.

---

## 10. Turn on Google login

**Licence: free.** "Sign in with Google" (Gmail and Google Workspace accounts) is in Twenty's normal AGPL code
(`auth/strategies/google.auth.strategy.ts`, no Enterprise header). Email and password login is also free and on by
default, so it stays as the backup.
**SAML and generic OIDC SSO (Okta, Entra ID, Keycloak, Cognito and so on) are Enterprise-only**
(`oidc.auth.strategy.ts`, `saml.auth.strategy.ts`). They are not enabled.

Who can sign in with Google: anyone with a Google account can create a *user*, but they only get into a workspace if
they were invited, or their email domain is on that workspace's approved list. Agencies cannot see each other.

**Steps (one time, about 15 minutes, done by the owner in Google Cloud):**
1. Go to https://console.cloud.google.com and create a project called "Caleto" (free).
2. APIs & Services → OAuth consent screen: type **External**, app name "Caleto", support email, logo, links to
   caleto.com, caleto.com/privacy and caleto.com/terms. Scopes: only `email`, `profile`, `openid`.
   With only these scopes Google needs no security review. Publish the app (until then only "test users" can log in).
3. APIs & Services → Credentials → Create credentials → OAuth client ID → **Web application**.
4. Authorized redirect URIs:
   - `https://crm.caleto.com/auth/google/redirect` (login)
   - `https://crm.caleto.com/auth/google-apis/get-access-token` (only if Gmail/Calendar sync is turned on later)
   - for local testing: `http://localhost:3000/auth/google/redirect`
5. Copy the Client ID and Client secret. Never put them in git or in chat.
6. On the server, add to the `.env` file next to `docker-compose.yml` (not in the repo):
   ```
   AUTH_GOOGLE_ENABLED=true
   AUTH_GOOGLE_CLIENT_ID=<client id>
   AUTH_GOOGLE_CLIENT_SECRET=<client secret>
   AUTH_GOOGLE_CALLBACK_URL=https://crm.caleto.com/auth/google/redirect
   AUTH_GOOGLE_APIS_CALLBACK_URL=https://crm.caleto.com/auth/google-apis/get-access-token
   AUTH_PASSWORD_ENABLED=true
   ```
   `docker-compose.caleto.yml` passes these through from `.env`. Restart: `docker compose ... up -d`.
7. In each workspace: Settings → Security → keep "Google" and "Password" on.

With multi-workspace mode the login page is `https://app.crm.caleto.com`; Google always calls back to
`crm.caleto.com`, then Twenty sends the person to their own workspace subdomain. So one redirect URI covers every agency.

Gmail and Calendar sync need extra Google scopes that are "restricted"; for public use Google then requires a paid
yearly security assessment. Keep sync off at first, or use a separate OAuth client for it later.

**AWS Cognito instead?** Not with stock Twenty. Twenty can only talk to a provider like Cognito through its
OIDC SSO, which is Enterprise. Cognito would be an option only if we wrote our own small OIDC login in the AGPL code
(possible, but it is custom code we must maintain) or bought Twenty's Organization plan.

---

## 11. One login for both tools (Caleto CRM and Caleto Track)

Goal: one login for both the CRM and Caleto Track (Dub). Findings:

| Option | Works with CRM (free)? | Works with Track? | Notes |
| --- | --- | --- | --- |
| **A. Same Google login in both** (one Google OAuth client, both tools' redirect URIs on it) | Yes | Yes (Dub uses NextAuth Google, callback `https://track.caleto.com/api/auth/callback/google`) | Same Google/Workspace account opens both. If the person is already signed in to Google, each tool is one click. |
| B. Shared identity provider (Keycloak, Authentik, AWS Cognito) over OIDC | **No**: OIDC SSO is Enterprise in Twenty | Yes, with small changes in Dub | Would need Twenty's paid plan, or our own OIDC code in the CRM. |
| C. Microsoft login in both | Yes (`AUTH_MICROSOFT_*`, free) | Not built in Dub | Only if agencies use Microsoft 365. |

Conflicts and limits of option A:
- It is the **same login**, not a shared session: each tool still has its own session and its own user record.
  Signing out of one does not sign out of the other.
- Each person must be invited (or allowed by email domain) in **each** tool. Removing someone means removing them in both.
- Email and password accounts stay separate in each tool (two passwords). Push everyone to Google login.
- One OAuth client for both is fine; keep only `email`, `profile`, `openid` on it so no Google security review is needed.

**Recommendation:** option A now (Google login for both, email/password as backup), and invite agencies into both
tools at onboarding. Revisit a shared identity provider only if Caleto buys Twenty's Organization plan, or if we
later decide to write and maintain our own OIDC login. Not finished tonight: the Google client itself has to be created
by the owner (we do not touch Google accounts), and Track's side is in the caleto-track work.

---

## 12. AI features

**Licence: free.** Twenty's AI (the AI chat agent, AI steps in workflows, AI fields) is in the AGPL code
(`engine/metadata-modules/ai`, no Enterprise files). Only *custom* AI providers above 25 users need the
Enterprise key; the built-in Anthropic provider does not.

Turn on: add `ANTHROPIC_API_KEY=<key>` to the server `.env` (never in git), restart, then
Settings → Admin Panel → AI to pick default models. Each workspace's members can then use the AI chat and add
"AI agent" steps to workflows. Cost goes to Caleto's Anthropic account, so set a monthly spend limit in the
Anthropic console.

Tested live in Docker with an Anthropic key:

| Test | Result |
| --- | --- |
| Settings > AI > Models | Lists the model levels (Extra Fast to Extra Smart). |
| Ask the AI chat which deals are in Screening and their total | Pass: correct 2 deals, $105,000. |
| Ask it to create a deal for a company and add a task | Pass: deal and task saved and linked (checked in the database). |
| Ask it to build and switch on an automation with an AI step | Pass: on each new deal, the AI writes a welcome note on it. Created a deal and the note appeared. |

AI fields were not tested. The assistant is called "Marcel" in the chat, Twenty's default name; it can be renamed later.

## 13. Live server (crm.caleto.ai)

Runs on the AWS Lightsail server `caleto-apps` (3.130.29.32, 4 GB, shared with Caleto Track), in `~/caleto-crm`.

| Part | How |
| --- | --- |
| Image | Built on the Mac for x86 (`docker buildx build --platform linux/amd64 --target twenty`), copied with `docker save | ssh docker load`. The server is too small to build it. |
| Containers | server, worker, Postgres 16, Redis. Memory caps 900 + 800 + 256 + 128 MB. |
| Secrets | `~/caleto-crm/.env` on the server only (mode 600): database password, encryption key, app secret, Anthropic key. |
| HTTPS | The shared Caddy in `~/proxy`. `crm.caleto.ai` and `*.crm.caleto.ai`; client subdomains get a certificate on first visit (on-demand TLS, only for `<name>.crm.caleto.ai`). |
| DNS | Route 53: `crm.caleto.ai` and `*.crm.caleto.ai` point to the server. |
| Workspaces | One per client at `<name>.crm.caleto.ai`. Sign-in at `app.crm.caleto.ai`. Only the server admin (first account) creates workspaces. |
| Backups | `~/caleto-crm/backup.sh` every night at 3:15 to `~/backups`, kept 14 days. |

Setup lock: until the first admin account exists, Caddy only lets in the owner's IP (`@setup_lock` lines in
`~/proxy/Caddyfile`). Remove those lines and reload Caddy after the admin account is made.

Update: build the amd64 image on the Mac, `docker save caleto-crm:amd64 | gzip | ssh ubuntu@3.130.29.32 'gunzip | docker load'`,
then `cd ~/caleto-crm && docker compose up -d`. Startup runs database upgrades first and can take several minutes.
