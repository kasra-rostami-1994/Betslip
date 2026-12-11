# Betslip
Betslip - Update: 2.1.13 (Betslip Update 28)

Betslip is a static HTML/CSS/vanilla-JS application with Node.js serverless API routes on Vercel and Upstash Redis.

## Vercel Web Analytics — Update 22
- Enabled Vercel Web Analytics for the static HTML application using Vercel's native `/_vercel/insights/script.js` endpoint and the required client queue shim in `public/index.html`.
- No npm package or framework migration is required; the project is static HTML/CSS/vanilla JavaScript with Vercel serverless API routes.
- Footer version: 2.1.7. Analytics data collection starts only after this change is deployed to Vercel.

## Persian and English interface — Update 23
- Follow-up fix in Update 25: translated every status label used by the Risk tab, including Critical, Close, Pending, On track, Finished — correct, and Bets lost.
- Added a persistent Persian / English language selector in the site header.
- English mode switches the document to left-to-right layout; Persian remains right-to-left and is the default for new visitors.
- Added a centralized browser-side translation dictionary for navigation, bet entry and editing, match/result dialogs, risk views, statistics, trash, Telegram settings, tooltips, alerts, and confirmation prompts.
- The selected language is saved locally in the browser and restored on later visits; switching languages does not modify bet records or account data.
- Match names, competition names, and user-entered bet names/notes are preserved as entered.
- Date and time labels follow the selected language and locale.
- Footer and package version: 2.1.10. The independent Jalali/Gregorian calendar selector is included.

## Risk tab English labels — Update 25
- Added missing English translations for the six status labels used by the Risk tab so dynamically rendered risk statuses follow the selected interface language.
- No risk scoring, ordering, colors, or bet data behavior changed.

## Required environment
- `INVITE_CODE`: optional registration gate; set it before allowing public signups.
- `CRON_SECRET`: required for the scheduled notification endpoint.
- `SITE_BASE`: optional canonical base URL only when the app is mounted under a subpath (for example `https://example.com/betslip`). Omit it for a dedicated subdomain.
- `TIMEZONE`: optional; defaults to `Europe/Istanbul`.
- Upstash Redis: `KV_REST_API_URL` + `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`.
- Football providers: `FOOTBALL_DATA_KEY`, `APIFOOTBALL_KEY`, `SOCCER_DATA_KEY` are optional.

## Telegram setup
1. Open Betslip, sign in, then open **Settings → Telegram**.
2. Create a bot with BotFather and paste its token into the password field. Enter the numeric Chat ID of the private chat that should receive commands and notifications.
3. Save the settings, then press **Test message**. The bot must be able to message that chat; for a private chat, open the bot and press Start first.
4. Press **Activate bot commands**. This validates the token, registers the HTTPS webhook with Telegram's secret-token header, and publishes the command menu.
5. In Telegram, send `/start`. Available commands: `/bets`, `/bet`, `/live`, `/risk`, `/summary`, `/history`, `/hbet`, `/stats`, `/status`.
6. Enable automatic notifications and choose kickoff, goal/VAR, full-time, and digest preferences. Use **Run notification test** to send an immediate status digest.
7. Use **Disconnect bot** before retiring or replacing the webhook. This removes the webhook but keeps the saved bot token and Chat ID so it can be activated again.

The bot token is stored server-side in the user's private Redis settings and is never returned by the settings API. Do not paste it into source code, GitHub, URLs, or support messages. Each Telegram bot token can have only one active webhook; use a separate bot token for each independent Betslip account.

## Notification scheduler
The GitHub Actions workflow `.github/workflows/notify.yml` calls `/api/notify` every five minutes using the `CRON_SECRET` Authorization header. Configure these GitHub Actions repository secrets:
- `CRON_SECRET`: exactly the same value as the Vercel environment variable.
- `SITE_URL`: the deployed site's base URL, without a trailing slash.

Do not put the cron secret in a query string. If cron-job.org is also configured, it may call the same endpoint with the Authorization header; duplicate runs are guarded per user, but use one scheduler where possible. The first scheduler run records a baseline and does not generate historical kickoff/goal notifications. Subsequent runs detect state transitions. Vercel environment changes require a new deployment before functions use them.

## Operations and diagnostics
- `/status` in Telegram and the Telegram settings panel show the latest per-account scheduler run.
- `/api/notify?me=1` runs a one-off test for the authenticated user; it does not require the cron secret.
- `/api/notify?auto=1` is the quiet client-side ping; it does not send a forced digest.
- Webhook updates are authenticated with Telegram's `X-Telegram-Bot-Api-Secret-Token` header and deduplicated by update ID.
- The scheduler isolates per-user failures and records the error in that user's status.

## Bet risk levels and card layout
- Every bet has exactly one risk label: بسیار امن، امن، متعادل، پرریسک, or بسیار پرریسک.
- Risk labels are selected from a fixed dropdown and use a consistent green-to-red color scale on bet cards.
- Existing labels are normalized on the next sign-in/load; when a legacy bet had multiple recognized labels, the highest-risk label is retained. Unknown legacy labels default to متعادل.
- Desktop bet cards use a larger two-column layout; mobile remains single-column.

## Football data providers
- SportScore: always-on, no-key public REST feed for football scores and match lookup. Its required visible dofollow attribution link is placed directly on the SportScore provider chip in the API status panel.
- OpenLigaDB: public Bundesliga/DFB data source.
- TheSportsDB: public v1 key `123`.
- Soccer Data: requires `SOCCER_DATA_KEY`; never commit the key.
- Sofascore: unofficial endpoint; may return HTTP 403/challenge and is not guaranteed.
- Forebet: automated access currently returns HTTP 403; no public API or reuse permission has been verified, so prediction ingestion remains disabled.

## Football-style bet cards — Update 17
- Each selection is now shown as a fixture card with the league/competition header, home and away team identities, available team crests, live or final score, kickoff/status, selected market, and leg odds.
- Fixture cards remain visible inside active, archived, shared, and public-profile bets without requiring an extra expand action.
- Existing bet actions, manual result entry, source diagnostics, selection status, and all financial summary fields remain available.
- Team crests use the logo URLs already supplied by the live-score feed; missing logos fall back to team initials. No new provider or external API dependency was added.
- This is a Preview-only design change until explicitly approved for Production.


## Bet card interaction and density — Update 18
- Restored per-ticket expand/collapse controls; each ticket remembers its open state in local storage, while public shared tickets remain expanded.
- Reduced fixture-card spacing, team crests, score block, and metadata sizing for a denser ticket view.
- Match-card borders now use the same result/prediction status color as the status indicator; live matches retain the animated dot. Hovering a fixture card adds a subtle brighter highlight.
- Risk tab game groups use a three-column desktop layout, two columns on medium screens, and one column on narrow screens; their nested ticket rows are more compact.
- No API, database, or settlement logic changed. Preview only.


## Active ticket density and risk label colors — Update 19
- Reduced active-ticket header spacing and typography, and placed each ticket metric/date/status metadata item in a separate rounded rectangle.
- Reduced active-ticket fixture cards to approximately two-thirds of their previous visual scale while keeping match details and controls available.
- Applied explicit, higher-specificity styles for all five risk levels (green, lime, yellow, orange, red) so the generic blue `.tag` style cannot override their colors.
- Changes are scoped to the active tab for ticket/card sizing; risk-level color rules apply wherever risk tags appear.
- Preview only; no Production deployment or merge.


## Active ticket readability — Update 20
- Increased active-ticket typography by approximately 1.5–1.8× across ticket titles, metadata, metrics, match teams, scores, selections, odds, and controls; mobile sizes were adjusted separately to remain readable without overflow.
- Slightly narrowed active ticket containers (97% desktop / 98% mobile) while keeping the existing responsive grid.
- The larger typography supersedes the overly compact text sizing from Update 19; the fixture-card layout and five risk colors are retained.
- Preview only; no Production deployment or merge.


## Live result box fit — Update 21
- Slightly widened only the centered score/status column inside active-ticket fixture cards (68px desktop, 64px mobile) and increased the result box's minimum height/padding so live status text fits cleanly.
- No font sizes, team/logo sizes, ticket widths, card spacing, or other component dimensions were changed.
- Version 2.1.6. Preview validation before Production promotion.

 
## Independent calendar preference — Update 22
- Added a separate Persian (Jalali) / Gregorian calendar selector beside the language switch; language and calendar can now be combined independently.
- The selected calendar is saved locally per browser and applies to match kickoff dates, timestamps, archive dates, and analytics date labels without changing stored timestamps or bet data.
- The default preserves the previous behavior (Persian UI starts with Jalali; English UI starts with Gregorian) until the user selects a calendar explicitly.
- Version 2.1.9. Preview only; no Production deployment or merge.


### Update 26 — Risk tab localization fix (2.1.11)
- Risk-tab status labels are now selected directly from the active document language during rendering, rather than relying on the generic mutation-based translator.
- No risk calculations, sorting, colors, or bet data were changed.


### Update 27 — Direct localization for bet risk tags (2.1.12)
- Bet-card risk tags now resolve their visible label directly from the active language dictionary when rendered, including the Risk tab's ticket cards.
- The fix does not depend on the mutation observer and does not change stored risk values, risk scoring, colors, or ordering.


## Additional sports data providers — Preview integration
- Added server-side adapters for 5DollarFootballAPI, Sportmonks, and AllSportsAPI to the football live feed. Each source is optional and activates only when its environment variable exists.
- Added authenticated `/api/sports` endpoints for BALLDONTLIE NBA games and CollegeFootballData games. Supported query examples: `?sport=basketball&from=YYYY-MM-DD&to=YYYY-MM-DD`, and `?sport=college-football&year=2026&week=1`.
- Added authenticated `/api/odds` for OddsPapi discovery, fixture lookup, and bookmaker odds: `?action=sports`, `?action=fixtures&sportId=10&from=...&to=...`, and `?action=odds&fixtureId=id...`.
- Provider credentials are read only from server-side environment variables. No API keys are stored in source code or returned to clients.
- Redis caching is applied to the authenticated sports and odds endpoints to reduce free-tier quota usage. Provider failures are isolated and reported per source.
- Required environment variable names are listed in `.env.example`. Do not commit real credentials.
- ScoreBat was not integrated because the user did not obtain API access.


## SportScore API activation — Update 28
- Enabled the existing SportScore adapter by default; it no longer requires the `SPORTSCORE_ENABLED` environment flag.
- The adapter reads the documented public football matches endpoint and uses the documented match/team lookup endpoints when a bet leg is missing from the main feed.
- SportScore requires no API key. Provider requests use the existing short server-side cache/CDN cache strategy; its published free-tier guidance is approximately 10,000 requests per 24 hours per IP with 60-second edge caching.
- Added a visible dofollow SportScore link to the provider status chip to satisfy the provider's attribution terms without adding a large footer badge.
- Production release version: 2.1.13.
