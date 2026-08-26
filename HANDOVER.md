# Fastlane Handover

This file is the quickest way to continue Fastlane on another machine without reconstructing context from chat history.

## Project Summary

- App name: `Fastlane`
- Repo: `https://github.com/ramsaijanapana/FastLane.git`
- Stack: Expo + React Native + React Native Web. **Express and OAuth are deferred leftover paths, not v1.**
- Platforms: Web, Android, iOS (store binaries, simulators, and devices remain queued)
- Current branch: `feat/fastlane-local-first` @ `89931b5` (full SHA `89931b5fe5d277ba51a8314c4544294b0e65742e`). **Not `main`.**
- Purpose: on-device fasting, meal, calorie, hydration, and insights tracking with a lightweight XP/streak/quest loop. Cloud accounts and social login are **not** offered.

Fastlane is **not** publish-ready.

## Current Status

Status is **source-authored local-first on this branch**. This is not a tested or store-ready state.

- Dashboard, Journal, Insights, and Settings remain. Tab label is **Settings**; Device chip; status **On device**.
- Theme switching remains in source.
- Tracking is authored to persist on this device (`fastlane-state-v2`). Settings copy: **Tracking stays on this device. Cloud sync is not offered.**
- Production `cloudAccountsEnabled === false` and `openFoodFactsLookupEnabled === false` (literal constants; no env toggle).
- Auth/sync/Google/Facebook are **not** offered. Boot clears a stored session and does not hydrate it.
- Privacy Policy / Terms of Use production constants are blank (`''` / `''`) pending human U1. Empty selectors render no Legal chrome.
- Task 9 confirmed local reset is in source: Settings danger **Clear data on this device**; confirm overwrites current storage, removes legacy `fastlane-state-v1`, and calls `syncReminderSchedule(false, next.settings.reminderHour)`. Runtime/native proof is queued.
- Render / Fly / EAS / GitHub deploy files are leftover configs, not a live v1 backend or store pipeline.
- Jest, typecheck, web build, Expo, EAS, simulator, emulator, device, signing, and store work are **queued**. `node_modules` is absent. The disk gate is closed.

## Most Important Files

App shell and state:

- `src/AppShell.tsx`
- `src/constants.ts`
- `src/types.ts`
- `src/utils.ts`
- `src/theme.ts`

Release honesty (v1 source of truth):

- `src/config/releaseCapabilities.ts`
- `src/config/cloudUi.ts`
- `src/config/legalLinks.ts`
- `src/config/remindersSupport.ts`
- `src/copy/disclaimers.ts`
- `src/services/destructiveConfirm.ts`

Main screens:

- `src/screens/DashboardScreen.tsx`
- `src/screens/JournalScreen.tsx`
- `src/screens/InsightsScreen.tsx`
- `src/screens/SettingsScreen.tsx`

Shared UI:

- `src/components/ui.tsx`

Client services (local-first):

- `src/services/foodEstimate.ts`
- `src/services/foodLookup.ts` (network lookup gated off in production)
- `src/services/backup.ts`
- `src/services/haptics.ts`
- `src/services/notifications.native.ts` (authored daily `Fastlane reminder`; disable cancels all)
- `src/services/notifications.web.ts` (enable returns false; disable returns true; no schedule APIs)

Deferred / leftover (not how the app works in v1):

- `src/services/api.ts`
- `src/services/authStorage.ts`
- `src/services/socialAuth.ts`
- `server/index.js`
- `render.yaml`
- `fly.toml`
- `Dockerfile`
- `eas.json`
- `.github/workflows/deploy-web.yml`
- `.github/workflows/mobile-preview.yml`
- `.github/workflows/mobile-release.yml`
- `.env.example`

Other config:

- `app.json` (bundle `com.fastlane.tracker`; no EAS `projectId`)

Tests (authored, **not run** in this worktree):

- `__tests__/releaseCapabilities.test.ts`
- `__tests__/cloudUi.test.ts`
- `__tests__/disclaimers.test.ts`
- `__tests__/foodLookup.test.ts`
- `__tests__/remindersSupport.test.ts`
- `__tests__/destructiveConfirm.test.ts`
- `__tests__/legalLinks.test.ts`
- `__tests__/localReset.test.ts`
- `__tests__/utils.test.ts`
- `__tests__/foodEstimate.test.ts`

## What Was Recently Changed

Most recent work **on this branch** is Tasks 1–9 local-first honesty:

1. Compile-time capabilities: cloud accounts and Open Food Facts lookup false.
2. Cloud UI predicates and on-device chrome (Settings / Device / On device; social toolbar and auth forms off).
3. Locked medical / nutrition disclaimer strings on Dashboard, Journal, Insights, and Settings.
4. Barcode lookup returns local fill before `fetch` when the flag is false.
5. Reminder support honesty: iPhone/Android only; web hides Reminder On.
6. Confirmed destructive local edits.
7. Empty-safe Privacy / Terms slots (production URLs stay `''` / `''`).
8. Confirmed local data reset, plus the Task 9 fix: reminder cancel on confirm and overwrite-then-drop-legacy storage.

Historical overlay commits from before this branch (not “latest”):

- `ced6d43` Fix start time editor overlay
- `3f270c2` Polish fast start picker controls
- `163c0ad` Add plain-language meal calorie estimation
- `2ce1148` Add fast start editing and food code scanning

## What Has Been Verified

Automated typecheck, Jest, web build, and browser register/login/cloud-push were recorded on a **previous machine** in an older HANDOVER. **This worktree has not re-run them.** `node_modules` is absent. Disk available 55 GiB. Treat those checks as **queued, never passed here**. Do not treat register / logout / login / manual cloud push as current smoke.

Source inspection on `89931b5` is what this handover describes. Native `Alert.alert`, native daily-reminder cancel after confirmed reset, Expo, EAS, simulators, emulators, devices, signing, and store listings are unverified.

## Setup On A New Machine

### 1. Install prerequisites

- Git
- Node.js 18+ (LTS is fine)
- npm
- Optional later (U2 / device QA, not required to read this branch):
  - Android Studio
  - Xcode on macOS
  - Expo account for EAS (no project id in this checkout)

### 2. Use this local-first branch

Do not assume `main`. In this recovery layout the worktree already is:

```text
…/FastLane/.worktrees/fastlane-local-first
branch feat/fastlane-local-first
HEAD 89931b5fe5d277ba51a8314c4544294b0e65742e
```

A fresh clone of the GitHub remote still needs this branch checked out. v1 does not require copying `.env.example` or starting `npm run server`.

### 3. Install packages (queued)

```bash
npm install
```

Install, typecheck, and tests are **queued** behind ≥60 GiB free disk. This recovery worktree has not run them.

### 4. Start the app (after install; not run here)

```bash
npm run start
```

Or:

```bash
npm run web
```

Do not start the backend to use the local-first UI. Cloud chrome is off.

### 5. Queued checks (commands only; not passed here)

```bash
npm run typecheck
npm test -- --runInBand
npm run build:web
```

## Local production-style web run

The single-origin Express + `dist` path is leftover hosted-auth scaffolding. It is not v1. If someone is inspecting that deferred server:

```bash
npm run build:web
set NODE_ENV=production
set SERVE_WEB_DIST=1
set ENFORCE_HTTPS=0
set TRUST_PROXY=0
npm run start:prod
```

## Secrets And Non-Repo Items

Do not transfer Google / Facebook / JWT / Fly secrets so social login or hosted auth “works immediately.” Those are deferred (U5).

Expo / Apple / Play credentials remain external U2 and are **not** in-repo. `.env` must not be committed.

`.env.example` still scaffolds empty OAuth/JWT names, including `FASTLANE_JWT_SECRET=change-me-before-production`. That file is leftover cloud setup, not v1 Sign In.

## Deployment Notes

Web and native deploy files are leftover scaffolding, not a v1 store backend:

- Render via `render.yaml`
- Fly via `fly.toml`
- EAS via `eas.json`
- GitHub Actions `.github/workflows/deploy-web.yml`, `mobile-preview.yml`, `mobile-release.yml`

File-JSON persistence on the Express server is a reason **not** to treat Fly/Render as v1 account hosting. Do not treat any Fly or Render URL as Fastlane’s production API. This handover does not list a public hosted URL.

No EAS project id, signing, or store credentials are in this checkout. Preview/production EAS commands are not claimed run.

## Known Practical Notes

- On some Windows shells, `node` or `npm` may not resolve until a new terminal session is opened after Node installation.
- Camera-based scanning on iOS/Android would require a native rebuild after native dependency changes; that rebuild is queued.
- Web camera scanning historically needed `localhost` or HTTPS; that is not verified here.
- Default source settings: display name `Tracker`, 16h goal, `remindersEnabled === false`, `reminderHour === 19`.
- In-app copy:
  - `FastLane provides general wellness information and is not medical advice.`
  - `Calorie estimates are approximate and are not nutrition advice.`
  - Reminders unsupported: `Reminders are available on iPhone and Android only.`

## Good First Checks On A New Machine

After the disk gate opens (not this worktree):

1. `npm install`
2. `npm run typecheck`
3. `npm test -- --runInBand`
4. `npm run build:web`
5. `npm run start` or `npm run web` **without** `npm run server`
6. Manual local-first flows (not cloud):
   - start a fast
   - edit the start time
   - log food with calories
   - estimate food from words
   - add water
   - open insights
   - change theme
   - confirm Settings shows no Sign In / Legal chrome
   - confirm scan fill is local (no Open Food Facts)
   - confirm **Clear data on this device** after Task 7 confirm

Do not use register / login / cloud push as a health check.

## Suggested Next Work

There is no remaining in-repo product-code slice from Tasks 1–9. Task 10 is documentation honesty only.

Remaining work is outside this docs commit:

1. Disk-gated toolchain: `npm ci` / install, Jest, `tsc --noEmit`, `build:web`.
2. Sequential Expo / native archives / simulator / emulator / device QA (including native reminder cancel after reset).
3. Human U1: real Privacy Policy / Terms of Use HTTPS destinations (do not invent URLs; do not edit `legalLinks.ts` until those destinations exist).
4. Human U2: Apple Developer Program, Play developer, Expo/EAS `projectId`, signing, bundle uniqueness.
5. Human U3: medical/legal review of stage titles, calorie estimates, age rating.
6. Later U4/U5: Open Food Facts true-flag and phase-2 cloud (HTTPS API, JWT, OAuth, account deletion).
7. U6 public `LICENSE` (absent) and U7 ops for leftover `deploy-web.yml`.

Do not treat “verify social auth on devices” or “complete App Store / Play setup” as the next code task.

## Short Resume Prompt

If another person or session picks this up, this prompt is enough:

> Continue Fastlane local-first on `feat/fastlane-local-first` at `89931b5`. Cloud accounts and social login are deferred. Production flags keep cloud and Open Food Facts off. Privacy/Terms URLs are empty pending human U1. Tests are authored and not executed here. Read `HANDOVER.md`, `README.md`, `src/config/releaseCapabilities.ts`, and `src/AppShell.tsx`. Fastlane is not publish-ready.
