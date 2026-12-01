# Betslip — Project Handoff (for an AI coding agent)

Read this whole file before making any change. It is written so a new agent (e.g. Claude in Cowork / Claude Code) can continue work without re-deriving the architecture or asking the owner to re-explain it. The owner communicates in **Persian**; the UI, all commit-style change summaries, and replies to the owner should be in Persian. Code, identifiers and comments in the codebase are a mix of English code with Persian comments/strings — keep that convention.

## 1. What this is

A personal sports-betting tracker ("Betslip") for one person (and now a small multi-user base) who places accumulator bets on **sportsbet.io** (stakes in USDT). The site:
- Lets the owner paste a bet slip's text (copied from sportsbet.io) or enter bets manually, and tracks each leg against live football results pulled from several public APIs.
- Colors each leg/bet by how it's trending (green=correct & finished, blue=live & on track, orange=live & borderline, red=wrong, gray=not started).
- Has a risk view (which live games threaten which bets), full statistics with time-range analysis and charts, a trash/archive system, daily automatic backups, a Telegram bot + push notifications, and the beginnings of a social layer (public profiles, leaderboard, score).
- Is hosted at **kasrarostami.ir** (personal site built with GitHub + Vercel). Betslip itself is deployed as its own Vercel project, reachable either as a subdomain (`betslip.kasrarostami.ir`, via a CNAME) or as a path (`kasrarostami.ir/betslip`, via `rewrites` in the main site's `vercel.json`/`next.config.js`). Both have been used across this project's history — check which one is currently wired up before assuming.

Current version: **2.1.6** ("Betslip Update 21"). The owner's convention: every shipped change gets a version bump and a one-line summary in the format `Betslip Update : x.y.z - Short Comma Separated List Of Changes (Betslip Update N)`, and a zip of the whole project named `Betslip Update N`. Keep following this convention unless the owner says otherwise.


### Update 17 — fixture-style bet cards (Preview branch)
- The production entry point is `public/index.html` (the deployed page is a self-contained HTML document with its active CSS and browser logic inline). Do not assume the parallel `public/*.js` modules are the active page implementation without checking the entry point.
- Each bet leg is rendered as a compact football fixture card: competition metadata, team crests (when provided by the existing ESPN event normalization), home/away team names, score or kickoff/status, selected market, and individual odds.
- Legs are visible by default in active, archived, shared, and public-profile bet views. The existing manual score-entry interaction, source diagnostics, and mapping controls are retained.
- Logo URLs are accepted only over HTTPS and missing/broken crests fall back to initials. No provider/API dependency or data migration was introduced.
- Current implementation branch: `feat/match-card-betslip-redesign`. Preview only; do not merge or deploy to Production without the owner's explicit approval.

## 2. Stack & hosting

- **No build step.** Plain HTML/CSS/vanilla JS on the client, plain Node.js serverless functions on the server (Vercel's `api/*.js` convention — each file exports `module.exports = async (req, res) => {...}`, not Express).
- **Database: Upstash Redis**, connected via Vercel's integration, accessed over its REST API (no Redis client library — a tiny `fetch`-based wrapper in `_lib.js`). The owner asked whether a separate database (MongoDB) was needed for the social features; the answer given and implemented was **no** — Redis hashes are enough at this scale, and it's deliberately kept inside the Vercel+Upstash setup.
- **Hosting: Vercel**, deployed from a **GitHub repo**. The owner has no local dev environment — every change ships as a zip they copy/paste (or re-upload) into GitHub via the web UI, so **always produce complete, ready-to-paste file contents, never diffs/patches the owner has to apply by hand.**
- **Live football results**: ESPN's undocumented public scoreboard API; Sofascore's unofficial API (community-documented endpoints, no official SLA/auth/rate-limit guarantees); football-data.org (needs free API key), API-Football (needs free API key, rate-limited so only called as a last resort and cached), TheSportsDB (free public key). All normalized and merged in `api/live.js`.
- **Telegram**: a bot (BotFather token) with a webhook (`api/telegram.js`) for on-demand commands, plus a separate polling/cron endpoint (`api/notify.js`) for push notifications, triggered externally (GitHub Actions workflow and/or cron-job.org) because Vercel's own cron on the Hobby plan is too coarse.
- **Font**: Yekan (Persian typeface), self-hosted as `public/fonts/Yekan.woff2` (MIT-licensed `typeface-yekan` npm package), loaded via `@font-face` in `app.css`.

## 3. Repository layout (current, after the v2.0.0 rewrite)

```
betslip/
├── vercel.json              # functions maxDuration config
├── package.json             # {"version": "2.0.0", node >=20, no real deps}
├── README.md                 # short ops notes (env vars, telegram setup, scoring formula)
├── .github/workflows/notify.yml   # optional: pings /api/notify every 5 min
├── api/                      # Vercel serverless functions
│   ├── _lib.js                # Redis REST client, auth/session helpers, profile helpers
│   ├── _core.js                # ⚠️ MUST stay byte-identical to public/core.js (see §5)
│   ├── _tg.js                  # shared Telegram helpers (send, analyze bets, matching)
│   ├── auth.js                 # POST /api/auth — signup/login/logout/change-password
│   ├── data.js                  # GET/PUT /api/data — per-bet diff sync (see §6)
│   ├── share.js                 # GET /api/share?t=TOKEN — public read of one shared bet
│   ├── profile.js               # GET/PUT /api/profile — profile, public profile, leaderboard
│   ├── settings.js               # GET/PUT /api/settings — Telegram config per user
│   ├── live.js                   # GET /api/live — normalized live results from multiple providers
│   ├── notify.js                  # GET /api/notify — push-notification engine (cron-driven)
│   └── telegram.js                 # POST /api/telegram — bot webhook (on-demand commands)
└── public/                    # static site, no bundler — index.html loads these in order:
    ├── index.html               # shell; computes BASE, injects <script> tags for the rest
    ├── app.css                   # all styling (minimal/modern design, light+dark via CSS vars)
    ├── core.js                    # ⚠️ shared logic, identical to api/_core.js (UMD wrapper)
    ├── parse.js                    # sportsbet.io text-paste parser + bet-type picker list (CT)
    ├── store.js                     # network layer: api(), diff-based save/flush, live fetch
    ├── stats.js                      # statistics engine + inline SVG chart renderers
    ├── ui.js                          # all view-rendering functions (HTML-string based, no framework)
    ├── dlg.js                          # all <dialog> modals + their event bindings
    ├── app.js                          # router (hash-based), action dispatch table, boot/scheduler
    ├── sw.js                            # service worker (offline cache for static assets only)
    ├── manifest.webmanifest              # PWA manifest
    ├── icon-192.png / icon-512.png        # generated placeholder PWA icons
    └── fonts/Yekan.woff2, OFL-Yekan.txt    # self-hosted font + its license
```

There is **no build/bundle step** — `public/*.js` files are loaded as plain `<script>` tags in the order listed in `index.html`'s inline bootstrap script. They share one global scope (not modules), so load order matters and every top-level `const`/function name is effectively global across those files.

## 4. Deploying a change

1. Vercel project settings: **Root Directory** empty, **Framework Preset: Other**, Output Directory `public`.
2. Env vars (Vercel → Settings → Environment Variables):
   - `INVITE_CODE` — required for signup to be gated (set before anyone else can register).
   - `FOOTBALL_DATA_KEY`, `APIFOOTBALL_KEY` — optional, enable those two result sources.
   - `APIF_CACHE_SEC` — optional, default 600 (API-Football is heavily rate-limited on the free plan).
   - `CRON_SECRET` — required for `/api/notify` to accept scheduled (non-user) calls.
   - `SITE_BASE` — set to `https://kasrarostami.ir/betslip` (or whatever) **only if** the site is mounted on a subpath; omit if it's a subdomain.
   - `TIMEZONE` — default `Europe/Istanbul`, used for formatting times in Telegram messages.
   - Upstash Redis vars (`KV_REST_API_URL`/`KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`) — set automatically when you connect the Upstash integration in Vercel's Storage tab.
3. Because this ships via the GitHub web UI, when handing the owner a change: tell them to **delete and replace the whole repo content** for structural changes (like the v2.0.0 rewrite), or name the exact files to replace for smaller changes.
4. After any deploy that touches `CRON_SECRET`, `INVITE_CODE`, or other env vars, a **Redeploy** is required (Vercel doesn't hot-reload functions on env var changes mid-deploy in this setup's observed behavior).
5. Telegram webhook must be re-armed via the in-app "فعال‌سازی دستورات ربات" button (calls `settings.js` with `hook:true`, which calls Telegram's `setWebhook`) any time the base URL changes.

## 5. The shared Core module — critical invariant

`public/core.js` and `api/_core.js` **must be kept byte-identical**. It's a UMD module (works as both a `<script>` global `Core` object and a CommonJS `module.exports`) so the exact same bet-evaluation logic runs on the client (for instant UI feedback) and on the server (for the Telegram bot and notifier, which must agree with what the website shows). If you change one, copy the change to the other immediately. It currently exports: `fold, same, mt, chk, ev, pt1, pickTxt, lbl, fac, OCL, SN, gk, cons, betState, pts, settled, summary`.

Key functions inside it:
- `fold(name)` / `same(a,b)` / `mt(leg, liveEvent)` — fuzzy team-name matching (strips "FC", diacritics, etc.; also recognizes a hand-picked alias list like `crvena zvezda ↔ red star`, and filters out youth/reserve teams via a regex so e.g. "Viktoria Plzen U19" never matches a senior-team leg).
- `chk(pick, h, a)` — evaluates one pick code against a score. Returns `[matches, goalsNeededToFlip, monotonicDirection, asianOutcome]`.
- `ev(pick, liveState)` — turns `chk()`'s result plus the game's live/finished status into one of five UI colors: `g` (green, correct&done), `b` (blue, live&on-track), `o` (orange, live&close), `r` (red, wrong), `n` (gray, not started). Handles combo picks joined with `&` (all must hold).
- `cons(leg, liveEvents, now)` — resolves one leg's "current state": manual override (`leg.ov`) > saved final result (`leg.fin`) > majority vote across live sources that matched by team name. **Results are always 90-minute regulation time** unless the pick is `Q1`/`Q2` (qualification/progression bets, which use the actual match winner including ET/penalties) — this was an explicit, deliberate requirement from the owner (cup matches where regular-time result is what was bet on, not who advances).
- `betState(bet, liveEvents, now)` — full per-bet rollup: color counts, risk score, `finLoss` flag (true once a leg is both lost AND the match is over — this triggers auto-archiving), `cls` (one of `wr`/`near`/`ok`/`wait`/`won`/`lost` used for the active-tab filter pills).
- `pts(bet)` / `summary(records)` — the scoring formula for the leaderboard: **won bet = 10×ln(odds) points, lost bet = −5 points**. Owner said this formula is arbitrary and fine to tune later; it lives only in this one function.

### Pick-code reference (used throughout parsing, manual entry, evaluation, and display)

| Code | Meaning | Notes |
|---|---|---|
| `1` / `2` / `X` | home win / away win / draw | |
| `1X` / `X2` / `12` | double chance | |
| `O2.5` / `U3.5` | total goals over/under | half lines (x.5) exact; **also supports integer and quarter lines** (`O2.0`, `O2.25`) with proper half-win/half-loss/push settlement as of Update 11 |
| `HO1.5` / `HU1.5` / `AO0.5` / `AU0.5` | home/away team's own goals over/under | |
| `BY` / `BN` | both teams score / not both teams score | |
| `T3` | exact total goals = 3 | |
| `S2-1` | exact scoreline | |
| `AH1-1.5` / `AH2+0.5` | Asian handicap for home(1)/away(2), supports quarter handicaps | |
| `Q1` / `Q2` | home/away **progresses** (cup qualification) — uses full-time result incl. ET/pens, not 90-min | only addable via the manual game-by-game form, not the text parser |
| `A&B` (e.g. `1&O2.5`) | combo — every sub-pick must hold | |

## 6. Data model and sync protocol

The currently deployed `api/data.js` stores one JSON document per account at `betslip:d:<username>` with the shape `{ bets: [...] }`. GET returns that document; PUT replaces it and updates public-share token indexes. The Telegram webhook and notification scheduler must read this same key so their view of the account matches the website.

Important: do not describe this implementation as per-record Redis hashes or diff-based sync. Those mechanisms are not present in the current `api/data.js`. The single-document write model can be vulnerable to overlapping full-snapshot writes from multiple tabs; any migration to per-record storage must be a separately designed, backwards-compatible feature with data migration and restore tests.

### Bet risk classification

Every bet has exactly one value in its legacy `tags` array, representing its risk level: `بسیار امن`, `امن`, `متعادل`, `پرریسک`, or `بسیار پرریسک`. The editor uses a fixed single-select control. On load/import, legacy tags are normalized; if multiple recognized levels exist, the highest-risk level wins, while unknown legacy labels default to `متعادل`. The card displays this value with a green-to-red risk color scale.

### Bet record shape

A bet contains `id`, `name`, `stake`, `odds`, `win`, optional `cash`, `tags`, `note`, visibility fields (`vis`, `share`), timestamps (`created`, `upd`), optional archive/settlement fields (`arch`, `sett`, `res`, `auto`, `keep`, `del`), and `legs`. Each leg contains `home`, `away`, `pick`, `odds`, plus optional league, saved final result (`fin`), manual override (`ov`), and source mapping (`map`).

**Profile** data is stored in the `betslip:prof` Redis hash. **Sessions** use `betslip:sess:<token>` and are sent in the `Authorization: Bearer` header.

**Telegram config** is stored per account at `betslip:tgc:<username>`: bot token, chat ID, notification preferences, webhook secret (`hs`) and canonical base URL. Never expose the token through API responses or logs.
 
## 7. Server endpoints (all in `api/`, plain Node request handlers, not Express — no router library)

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/api/auth` | POST | none/session | `action`: `signup`\|`login`\|`logout`\|`passwd`. Rate-limited (15/15min per IP). `signup` needs `INVITE_CODE` to match if that env var is set. |
| `/api/data` | GET/PUT | Bearer | GET returns all records (triggers one-time legacy migration). PUT takes `{up, rm}` diffs. `?backup=YYYY-MM-DD` reads a daily backup. |
| `/api/share` | GET | none | `?t=token` → public-safe view of one bet (name/odds/legs only, never stake/cash/note/tags). |
| `/api/profile` | GET/PUT | mixed | `?board=1` → leaderboard (public profiles only). `?u=username` → that user's public profile + public bets. No query + Bearer → own profile (GET/PUT). |
| `/api/settings` | GET/PUT | Bearer | Telegram config. PUT with `hook:true` registers the Telegram webhook + bot command list. PUT with `test:true` sends a test message. |
| `/api/live` | GET | none | Merges ESPN (general + ~30 per-league queries), Sofascore, football-data.org, API-Football (`?apif=1` only), TheSportsDB. `?q=searchterm` → debug mode, returns raw matching events from all sources. `?sofaEventId=ID` → on-demand Sofascore event details, incidents, and graph points (requires `SOFASCORE_ENABLED=true`). |
| `/api/notify` | GET | CRON_SECRET or Bearer | The push-notification engine. Cron mode (`Authorization: Bearer CRON_SECRET` or `?key=`) loops every opted-in user. User mode (`?me=1`) runs once for the calling user — used by the in-app "run test" button. `?auto=1` is the quiet client-side ping (every ~55s while the tab is open and a live/soon game exists) that keeps notifications flowing without waiting on the external cron. Has a per-user idle-skip (`betslip:nx:<user>`) so it doesn't re-fetch `/api/live` for users with nothing live/soon — reduces Redis+API load. |
| `/api/telegram` | POST | webhook secret token | The bot. See §9. |

### Sofascore adapter (`api/live.js`)

The community-maintained Sofascore API reference uses the base URL `https://api.sofascore.com/api/v1`. Betslip calls it server-side; the browser never calls Sofascore directly.

- **Scheduled fixtures/results:** `GET /sport/football/scheduled-events/{YYYY-MM-DD}`. The adapter requests the current date and the next three days, then normalizes team names, kickoff timestamps, match status, regulation/current scores, winner, competition, country, round, and team/competition crest URLs into Betslip's shared live-event shape.
- **Event details (on demand):** `GET /event/{eventId}`.
- **Incidents (on demand):** `GET /event/{eventId}/incidents` — cards and other match incidents.
- **Match graph (on demand):** `GET /event/{eventId}/graph` — graph points and period metadata.
- **Inspection route:** `GET /api/live?sofaEventId={eventId}` fetches the three event endpoints above in parallel. The event response is required; incidents/graph failures are returned as warnings so partial detail data remains usable. This path is only called explicitly and does not add per-match requests to normal polling.
- The upstream reference also documents tournament/category discovery, seasons, standings, and events by round. Betslip does not currently query those endpoints because its live-score workflow needs scheduled fixtures and optional event inspection, not a separate league browser.
- Sofascore is **not an official supported API**. The documentation is community-maintained and does not establish authentication requirements, rate limits, uptime, terms of use, or an SLA. HTTP 403/challenge responses remain possible. The adapter tries the documented API host first and the website host as a fallback; provider failures are isolated from other sources.

## 8. Client architecture (`public/*.js`, load order matters, no modules/bundler)

- **`store.js`**: `S` = the in-memory state singleton (`bets`, `trash`, `LV` live events, `prof`, `tg` config, `tok`/`me` from localStorage). `api(path, opts)` wraps fetch with the bearer token and 401-handling. `save()`/`flush()` = the diff-sync described in §6. `liveFetch()` only calls `/api/live` when there's something un-resolved to watch (`needLive()`), and escalates to `?apif=1` only if a leg stays unmatched after the cheap sources (`needMore` flag) — this bounds API-Football usage.
- **`stats.js`**: pure functions over `S.bets`, no DOM. `statRows(range)`/`legRows(range)` filter by time window; `kpis()` computes win-rate/ROI/streaks/drawdown; `lineChart()`/`barChart()` render inline `<svg>` (no chart library — kept dependency-free since there's no bundler). Persian-calendar month bucketing via `Intl` with `ca-persian`.
- **`ui.js`**: `U` = UI-state singleton (active tab, sort, filters, selection set for bulk actions, open/collapsed bet ids persisted to localStorage). One `v<Tab>()` function per view (`vBets`, `vRisk`, `vHist`, `vStats`, `vBoard`, `vMe`, `vUser`, `vShare`, `vTrash`), each returning an HTML string assigned to `#view`. `render()` is the single re-render entrypoint; `renderList()` is a cheaper partial re-render for the bets/history list only (used after small state changes to avoid re-rendering the whole page).
- **`dlg.js`**: all `<dialog>` modal markup (built once in `mountDialogs()`) and their internal logic — login/signup form, the bet editor (3 input modes: paste text / game-by-game form / line-based manual), manual result entry, cash-out calculator, manual game-matching picker, Telegram settings, backup browser.
- **`app.js`**: hash-based router (`#/bets`, `#/risk`, `#/hist`, `#/stats`, `#/board`, `#/me`, `#/u/<name>`; `?s=token` and `?u=name` query params handle shared-bet and public-profile deep links without a hash). `ACT` = a flat `{actionName: handler}` dispatch table; all clicks are delegated through one `document.addEventListener('click', ...)` reading `data-a="actionName"` attributes — **this is the pattern to extend**, don't add new one-off event listeners, add a new key to `ACT` and a `data-a="..."` attribute instead. The results-polling scheduler (`sched()`) adapts its interval (30s when something's live/imminent, 5min otherwise, paused when the tab is hidden) and also drives the quiet Telegram auto-notify ping.
- **No CSS framework** — `app.css` uses CSS custom properties for theming (auto light/dark via `prefers-color-scheme`), RTL-first (`dir="rtl"` on `<html>`), and includes safe-area insets for mobile PWA use.

## 9. Telegram bot and notifications

### Bot setup and webhook

- `api/settings.js` is the authenticated settings endpoint. It stores each account's bot token and chat ID privately in Redis; GET returns only `hasToken`, never the token itself.
- Activating the bot validates the token with Telegram `getMe`, registers `/api/telegram?u=<account>` as an HTTPS webhook, and configures the command menu.
- Webhook requests are authenticated with Telegram's `X-Telegram-Bot-Api-Secret-Token` header. Chat ID is checked again before any command is processed. Telegram `update_id` values are deduplicated in Redis.
- Disconnect calls Telegram `deleteWebhook` and removes the local webhook secret/base URL while retaining the saved token and chat ID.
- Each Telegram bot token supports only one active webhook. Accounts that need independent bots must use independent bot tokens.

### Commands

`/start`, `/help`, `/bets`, `/bet N|name`, `/live`, `/risk`, `/summary`, `/history`, `/hbet N|name`, `/stats`, and `/status`. Inline keyboards provide number shortcuts for active and archived bets. The bot reads the same `betslip:d:<username>` account data document as the website.

### Automatic notifications

`api/notify.js` sends kickoff, goal/VAR, full-time/extra-time, bet won/lost transition and periodic digest notifications. It uses per-account state and locks, isolates errors between accounts, and does not advance notification state if Telegram rejects a send. The first run records a baseline; transition alerts begin on subsequent runs. The settings page and `/status` show per-account scheduler diagnostics.

### Scheduler

The GitHub Actions workflow `.github/workflows/notify.yml` runs every five minutes. Configure repository Actions secrets `CRON_SECRET` and `SITE_URL`; `SITE_URL` is the deployed base URL without a trailing slash. The workflow sends the secret in the Authorization header. Do not put cron secrets in query strings. Avoid running multiple independent schedulers unless required; per-account locks and transition state reduce duplicate sends.

### Runtime verification still required

Code changes do not prove the user's Telegram bot is connected. A real account must save its bot token and chat ID, send a test message, activate the webhook, confirm `/start`, and observe a successful scheduler run. Do not claim end-to-end delivery until these checks are completed on the Preview deployment.
 
## 10. Testing status — be honest with the owner about this

Every piece of this project was built and iterated **entirely inside a sandboxed container with no access to the owner's actual Vercel deployment, GitHub repo, or Telegram account.** Verification so far:
- `node --check` syntax validation on every file before every delivery.
- Unit tests (plain Node scripts, not committed to the repo) of `core.js`'s evaluation logic against hand-built score/time scenarios (regulation-time cutoffs, Asian quarter lines, combo picks, qualification bets, postponed/cancelled matches, youth-team false-matches).
- An end-to-end **jsdom** simulation (also not committed) that loads the real `public/*.js` files into a fake browser, drives the UI via real `click()`/`value=` DOM events (not by reaching into internal state), and confirmed: add-bet-via-paste → saves to a mocked server → renders correctly after expanding the card → live result matches and displays → edit flow → forced-save-on-tab-hide all work.
- A standalone test of `api/data.js`'s migration and stale-write-rejection logic against an in-memory Redis mock.
- **Never run against real Upstash Redis, real Vercel, real Telegram, or a real browser rendering the Yekan font.** The owner has been told this after every major delivery and asked to verify post-deploy. Keep doing that — don't claim something "works" beyond what was actually executed.

## 11. Feature/update history (condensed — for context on *why* things are the way they are)

1. Started as a single static `bet-dashboard.html` artifact (no backend) that parsed pasted bet-slip text and polled ESPN for live scores client-side with `localStorage` for manual overrides.
2. Rebuilt as a real Vercel+Upstash platform: accounts, server-stored bets, share links, archive/history, basic stats.
3. Progressively added: more live-result sources (Sofascore, football-data.org, API-Football, TheSportsDB) merged with majority-vote + source-name display; manual game-by-game bet entry with a full pick-code picker; 90-minute-regulation-time rule + qualification (`Q1`/`Q2`) exception; risk view (which live games threaten which active bets, sorted by severity, unstarted games pushed to the bottom); bet editing; bulk archive/delete; trash with 30-day recovery; auto-archiving of bets with a confirmed, finished losing leg (and hiding games that only appear in auto-archived bets from the risk view); tags & notes; cash-out calculator; monthly P/L chart + per-league stats; Telegram bot + push notifications (iteratively debugged — see §9); JSON export; parser hardening for live-in-progress score annotations in pasted text and for footer-line format variants.
4. **v2.0.0 ("Update 14")**: the big rewrite covered by this document — new UI/UX (Yekan font, minimal redesign), full statistics overhaul with time-range + chart analysis, per-bet diff-sync data layer (fixes data loss), daily auto-backups, user profiles with public/private/link-only bet visibility, a leaderboard/scoring system (foundation for the "see other users' stats" feature the owner wants to build out later), and `/history`+`/hbet`+`/status` Telegram commands.

## 12a. Recommended: build a Graphify knowledge graph before continuing

The owner wants to install **Graphify** (`https://github.com/Graphify-Labs/graphify`) in Cowork for this repo. It's a CLI/skill that parses a codebase locally (tree-sitter, no LLM calls for code) into a queryable graph, so an agent can run `graphify query "..."` / `graphify explain "..."` / `graphify path A B` instead of re-reading and re-explaining the whole project every session — directly useful here given how much cross-file logic this project has (the `core.js`/`_core.js` duplication rule, the `data-a` action-dispatch pattern, the shared evaluation logic used by both the site and the bot).

If available in the Cowork environment: `uv tool install graphifyy && graphify install --project`, then `/graphify .` once at the start of a session on this repo, and prefer `graphify query`/`explain`/`path` over grepping through `public/*.js` or `api/*.js` for "where is X handled" questions. Re-run `graphify update .` after pulling new changes.

## 12. Open items / explicitly requested next steps (from the owner, not yet done)

- Complete end-to-end Telegram verification on Preview using the owner's bot token and chat ID; verify webhook commands and at least one scheduled notification before calling the feature production-ready.
- Previously discussed but not yet built: trash-bin *undo toast* instead of requiring a trip to the trash tab; expanding the social layer (the owner wants, eventually, to let users compare stats with each other beyond the current read-only public profile/leaderboard — current `vis`/`profile` model is meant as the foundation for that, not the final feature); possibly a proper design-system pass per the frontend-design skill if one is ever run against this.
- The owner's house style for talking to them about this project: Persian language, concise but complete, be upfront about what was/wasn't actually tested, end feature-shipping replies with a one-line version/changelog summary, package deliverables as a zip named `Betslip Update N`.


### Update 18 — ticket controls and compact fixture cards
- Restored the per-ticket `جزئیات بازی‌ها / بستن جزئیات` control using the existing `OPEN` set and local-storage key; shared/public tickets stay expanded.
- Reduced fixture-card padding, crest dimensions, score block, metadata, and footer spacing.
- Added status-colored outlines to each fixture card (green/blue/orange/red/neutral) matching its existing status dot, plus a subtle hover highlight.
- Risk view game groups now use a responsive 3/2/1-column layout, with compact nested ticket rows.
- No provider/API, backend, database, or settlement behavior was changed. Branch `feat/match-card-betslip-redesign`; Preview only.


### Update 19 — active ticket compactness and risk tags
- Ticket sections rendered in the active tab receive the `active-bet` class; only these ticket headers and fixture cards receive the additional compact sizing.
- Active ticket date tags and each metric in the header are displayed in individual rounded rectangles for visual separation.
- Active-tab fixture cards are reduced to roughly two-thirds of their previous dimensions, including crests, center score, metadata, footer and spacing.
- Five risk label variants now use explicit high-specificity styles with distinct green/lime/yellow/orange/red colors, overriding the generic blue `.tag` styling.
- No data model, API, or settlement changes. Branch `feat/match-card-betslip-redesign`; Preview only.


### Update 20 — active ticket readability correction
- Increased active-ticket text sizing by approximately 1.5–1.8× across the title, status/risk/date metadata, metric labels and values, fixture metadata, team names, scores, selections, odds, and action controls.
- Added separate mobile typography values so the larger text remains readable within narrow screens.
- Slightly narrowed active ticket containers to 97% of their grid width (98% on mobile), preserving the responsive layout.
- This intentionally corrects the overly small typography introduced in Update 19. Existing fixture layout, risk colors, and all behavior remain unchanged.
- Branch `feat/match-card-betslip-redesign`; Preview only. No merge or Production deployment.


### Update 21 — live result box fit
- Only the centered score/status box in active-ticket fixture cards was enlarged: center column 68px desktop / 64px mobile, with a 48px minimum box height and adjusted internal padding.
- No typography or any other component/card dimensions were changed. Existing ticket widths, match cards, risk colors, and behavior are retained.
- Preview validation followed by requested Production promotion.
