# Field Visits: works without signal

A small Expo (React Native) app for a field agent who visits shops all day and logs each visit on their phone, often with no signal.

**[Watch the 33-second demo (MP4)](docs/demo.mp4):** in airplane mode, log a visit, close and reopen the app (the visit is still there, *Waiting to send*), then turn the signal back on and it goes to *Sent*.

<a href="docs/demo.mp4"><img src="docs/demo-poster.png" alt="Today screen in airplane mode: 1 visit saved on this phone, Waiting to send" width="270"></a>

- **Today** screen: a purple header with the day's visit count, a card saying whether anything is still only on the phone, then one card per visit marked *Sent*, *Sending*, *Waiting to send* or *Retrying in Ns*.
- **New visit** screen: shop name, how it went (4 big tiles), an optional note and an optional shop-front photo.
- Visits are saved in SQLite on the phone first. Sending to the server happens afterwards, in the background, with retries.

## Run it

This is a native development build (Expo prebuild), not Expo Go. Needs Node (built with v24), JDK 17, the Android SDK, and a running Android emulator or a phone with USB debugging.

```bash
npm install
npm run android    # runs prebuild, builds and installs the app, starts the bundler
```

`npm run android` generates the `android/` folder from `app.json` (it is not committed: Continuous Native Generation), builds it with Gradle and installs it on the emulator. The first build takes several minutes. After that, `npm start` is enough to reload JS changes into the installed app.

Tests (no device needed):

```bash
npm test
```

### Try the offline behaviour

At the bottom of the Today screen, open **Test without signal**:

1. Turn on **Pretend there's no signal**, then log two visits. They show *Waiting to send* / *Retrying in Ns*, and the card under the header says they're saved on this phone.
2. Close the app fully and reopen it. The visits are still there.
3. Turn the switch off. Both visits go to *Sent* within a second or two.
4. Set **Server fails** to *Mostly* and log a few more. Watch them retry with growing gaps (2s, 4s, 8s ... up to 60s) until they get through.

Real airplane mode on the emulator works too: the app stops trying while the phone reports no connection and sends everything as soon as it's back.

## How it works

**Rule: write locally first, sync second.** Saving a visit never waits on the network, so it can't fail because of it.

```
Save  ->  SQLite row, status "pending"  ->  UI shows it straight away
                    |
          sync engine picks it up (oldest first)
                    |
             "syncing" -> POST to server
              /                     \
        success                     failure
     status "synced"         back to "pending", attempts + 1,
                             next try after 2s, 4s, 8s ... max 60s (+ jitter)
```

Things that make "nothing is lost" true, not just likely:

- **The visit id is made on the phone** and doubles as an idempotency key. If the server stores a visit but the reply is lost, the retry sends the same id and the server keeps one copy, not two. (The fake server models this.)
- **One sync run at a time.** Several triggers firing together don't double-send. A visit saved during a run is picked up by a follow-up run, not left for the next trigger.
- **Crash recovery.** If the app is killed mid-send, the visit is stuck in "syncing". On start, those go back to "pending".
- **Nothing ever deletes a visit.** Failure only changes when it will be tried next.
- **Photos are copied out of the cache folder** into the app's documents folder, so the OS can't clear them.

When does it sync? Right after a save, when the network comes back (ignoring backoff), when the app comes back to the foreground, when the next retry is due, on pull-to-refresh or "Send now", and every 30s as a safety net.

The "server" is a stub inside the app (`src/core/api/fakeApi.ts`), as the brief allows. It adds latency, can fail on demand, and stores visits by id.

## Code layout

```
App.tsx                       fonts, start services, navigation
src/
  theme/                      colours, spacing, type scale
  components/                 shared UI: Screen, ScreenHeader, BottomBar, PrimaryButton, TextField, FieldLabel, FieldError
  core/                       no React here
    db/                       VisitStore interface, SQLite version, in-memory version (tests)
    api/fakeApi.ts            stub server
    sync/syncEngine.ts        WHAT to send: queue, retry, backoff, single-flight
    sync/scheduler.ts         WHEN to send: network, app foreground, timers
    sync/backoff.ts
    services.ts               wires the single app instances together
  features/visits/
    screens/                  VisitsScreen, LogVisitScreen
    components/               TodayHeader, SyncSummary, VisitCard, SyncBadge, OutcomePicker, PhotoPicker, EmptyState, DevNetworkPanel
    hooks/                    useTodayVisits, useSaveVisit, useSyncStatus, useNetworkSimulator, useNow
__tests__/                    sync engine + backoff tests
```

The sync engine takes its store, API and clock as arguments, so the tests run it against an in-memory store and a controllable fake clock, with no device and no waiting.

## Tests

`__tests__/syncEngine-test.ts` covers:

1. Online: a pending visit becomes synced.
2. Offline: the visit is kept, not retried before its backoff, then synced.
3. Forced sync ignores backoff.
4. Lost response: the server stored it but the phone saw an error, and the retry creates no duplicate.
5. Three sync calls at once send each visit once.
6. A visit saved during a run is still sent in that run.
7. App killed mid-send: stuck visits go back in the queue.
8. 20 visits against a server that fails 2 out of 3 times: all get through, none lost or duplicated.

`__tests__/backoff-test.ts` checks the delay doubles, caps at 60s and keeps jitter within 20%.

## Choices and limits

- **The fake server lives in the app.** That keeps it to one command, but it hides real HTTP failure modes (see below).
- **"Today" is the phone's local day.** An agent crossing a timezone at midnight could see a visit move.
- **Sync only runs while the app is open.** If the agent logs visits offline and never reopens the app, nothing is sent until they do.
- **The photo isn't uploaded.** Only the visit details are sent. The photo stays on the phone.

## What I'd do next

1. A real endpoint (`PUT /visits/:id`) that treats the id as an idempotency key, and a tiny local server so the app talks real HTTP.
2. Background sync (`expo-background-task`) so visits send even if the app is closed.
3. Photo upload as its own resumable step after the visit is sent, so a big photo on a weak signal never blocks the small visit record.
4. Edit and delete, with clear rules for when the server has a newer copy.
5. A UI test with React Native Testing Library for the save flow.

## One thing I'd change

The stub server treats every failure the same, so the engine retries everything forever. A real server returns different errors: a timeout or 5xx is worth retrying, but a 400 ("this visit is invalid") never will succeed and would retry every 60s for ever. I'd run a small local HTTP server instead of the in-app stub, mark 4xx responses as **needs attention** (shown to the agent, not retried), and add a test for it.

## Where I stopped / how I checked it

- `npm test`: 11 tests pass.
- I broke the engine on purpose 4 ways (removed the one-run-at-a-time guard, crash recovery, backoff, and the follow-up run). Each one made a test fail, so the tests do guard those rules.
- `npx tsc --noEmit` is clean, `npx expo-doctor` passes 20/20, and `npx expo prebuild` + Gradle `assembleDebug` builds the native Android app.
- Not yet checked on a device: <!-- TODO: update after running on an emulator or phone --> the screens and the offline walkthrough above.
- The splash screen (purple, white shop tile) only shows properly in a preview or production build. Expo says not to judge it in a dev build.

## How this was built

The brief asked for Codex. I built this with **Claude Code** (Anthropic's coding agent) instead: I had it plan first, pushed back on parts (folder structure, how simple the UI should be, whether a real backend was needed), then had it build step by step.
