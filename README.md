# MIQ Weight Loss Journey

A phone-first app for logging weight and daily habits. No account, no server: records stay in the browser on your device.

**Version 1:** a library of 12 guided sessions with animated moves, weight log and trend chart, daily check-in with meals, workouts, stopwatch, countdown and interval timer, daily challenge and streak, milestones, measurements, before and after photos, weekly review, a progress card to share as a picture, backup and restore (photos included), installable, works offline.

## Run it

Plain HTML, CSS and JavaScript, no build step.

    python3 -m http.server 8000

Tests: `node test.js`

## Publish

Settings → Pages → Deploy from a branch → `main` / root.

## Your data

Records live in this browser only. Clearing browser data deletes them, so use Profile → Back up now. Never commit a backup file to this repo.

This is a logging tool, not medical advice.

Fonts: Barlow and Barlow Condensed (SIL Open Font License, see `fonts/LICENSE.txt`).
