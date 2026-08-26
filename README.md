# Fastlane

Fastlane is a single-codebase Expo app for iPhone, Android, and web. **This branch is a local-first / no-account store-binary attempt.** Tracking is authored to persist on-device with AsyncStorage. **Cloud accounts, sync, and Google/Facebook sign-in are deferred code paths and are not offered in v1** (`cloudAccountsEnabled === false`). Open Food Facts network lookup is also off in production (`openFoodFactsLookupEnabled === false`).

Fastlane is **not** publish-ready.

## What is included

Source-authored product on this branch (not a runtime or store proof):

- Cross-platform React Native app with web support
- Live fasting timer with target presets
- Food logging that automatically closes an active fast
- Meal edit/delete flows and editable fast history
- Hydration logging with daily water goals
- Dashboard, Journal, Insights, and Settings tabs (tab label is **Settings**; status **On device**; Settings chip **Device**)
- Backup export/import using native file-sharing flows (import overwrite is confirmed)
- Fasting stage timeline with encouragement copy
- XP, streak, quests, badge-based gamification, and weekly targets
- Local persistence with AsyncStorage key `fastlane-state-v2`
- Camera scan entry that fills the meal locally for review (lookup does not call Open Food Facts when the production flag is false)
- Confirmed Settings action **Clear data on this device** (Task 9): overwrite current storage, drop legacy `fastlane-state-v1`, then cancel the authored reminder schedule. Runtime/device proof of that cancel is queued.

Account, OAuth, and Express sync code remain in the tree but are capability-gated off. Settings copy: **Tracking stays on this device. Cloud sync is not offered.**

Secure-store auth helpers remain for a later cloud phase; v1 boot clears a stored session and does not hydrate it.

Daily reminders are authored for iPhone and Android only. Web Settings does not offer Reminder On. Native schedule/cancel is source-authored (`Fastlane reminder`); device QA is queued.

In-app disclaimer strings (exact source copy):

- `FastLane provides general wellness information and is not medical advice.`
- `Calorie estimates are approximate and are not nutrition advice.`

Privacy Policy / Terms of Use slots exist in `src/config/legalLinks.ts` and are **empty** (`privacyPolicyUrl = ''`, `termsOfUseUrl = ''`). Settings shows no Legal chrome until a human U1 HTTPS URL is supplied. This repo does not invent that URL.

Jest files exist under `__tests__/` for capabilities, cloud predicates, disclaimers, barcode gate, reminders, destructive confirm, legal slots, and local reset. **They have not been executed in this worktree** (`node_modules` absent; disk gate closed).

## Run locally

These are the commands after a machine has Node 18+ and enough free disk to install. **Install, test, and typecheck are queued** behind ≥60 GiB free disk. This recovery worktree has not run them.

1. Install Node.js 18 or newer.
2. Install dependencies (queued here):

```bash
npm install
```

3. Start the Expo app (do not start the backend to use the local-first UI; cloud chrome is off):

```bash
npm run start
```

4. Launch a platform (queued; no simulator, emulator, or device run is claimed here):

```bash
npm run android
npm run ios
npm run web
```

5. Queued checks (not passed in this worktree):

```bash
npm run typecheck
npm test
npm run build:web
```

`server/` is leftover deferred cloud. Do not require `npm run server` for v1. Optional leftover `.env.example` names exist for a later cloud phase; they do not enable Sign In in production.

## Leftover hosted-auth scaffolding (not the v1 store backend)

These files remain in the tree as **deferred / non-v1** hosted-auth scaffolding. They are not shipped capability and are not Fastlane’s production API:

- `Dockerfile`, `.dockerignore`
- `fly.toml`
- `render.yaml`
- `.github/workflows/deploy-web.yml`
- `server/index.js`

Do not treat a Fly or Render URL as Fastlane’s production API. This README does not list a public hosted URL.

The Express app can still serve a web `dist` and expose the old auth API on one origin. That path is leftover cloud, not v1. Persistence on that server is a file-backed JSON store. It is **not** a reason to host accounts.

### Optional leftover commands (deferred cloud only)

```bash
npm run build:web
set NODE_ENV=production
set SERVE_WEB_DIST=1
set ENFORCE_HTTPS=0
set TRUST_PROXY=0
npm run start:prod
```

```bash
docker build -t fastlane .
docker run --env-file .env -p 8080:8080 -v fastlane_data:/app/server/data fastlane
```

Fly / Render / GitHub Actions recipes that set OAuth secrets or deploy when `main` changes are leftover. Enabling them is human/ops work (U5 / U7), not a v1 setup step.

## iOS and Android deployment scaffolding

EAS and GitHub mobile workflows exist as scaffolding only:

- `.github/workflows/mobile-preview.yml`
- `.github/workflows/mobile-release.yml`
- `eas.json` (`development`, `preview`, `production` profiles)

**No EAS project id, signing identity, or store credentials are in this checkout.** Preview/production EAS commands are not claimed run. Builds, simulators, devices, signing, and store listing remain queued.

`app.json` records bundle id `com.fastlane.tracker`. That identifier is not proof of App Store / Play uniqueness or enrollment.

Apple allows free local on-device testing, but App Store distribution requires the paid Apple Developer Program. That program is **not** set up by this branch.

## Deferred Google and Facebook login

OAuth env names remain in `.env.example`. Production UI does not offer Google or Facebook. Enabling them is a later phase (U5) after an HTTPS API, account deletion, durable storage, and legal authority (`src/config/releaseCapabilities.ts`). Do not register callback URLs as a v1 task.

## Deferred Express security model

JWT refusal of a default secret, Helmet, HSTS, compression, rate limits, and same-origin web serving describe the **deferred Express server**, not v1 client behavior. v1 does not expose Sign In / Register / Pull / Push.

## Notes

- The fasting stages are framed as common milestones, not medical advice. That matches the in-app `medicalDisclaimer`. In-app strings are a honesty floor, not clinician or store approval (U3 remains open).
- Default settings in source: display name `Tracker`, 16h fast goal, reminders off, reminder hour 19.
- Camera scan UI and the `expo-camera` plugin remain; network product lookup is a second, currently false flag.
- Native release config files (`app.json`, `assets/`, `eas.json`) are present as scaffolding.
- Post-code gates remain closed: install, Jest/tsc, Expo, native archives, sequential device QA, and human U1/U2/U3/signing/listings.

Fastlane is **not** publish-ready until those gates complete.
