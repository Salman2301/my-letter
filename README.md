# my letter

Send a personalized letter to express how you feel. Live at https://letter.ascodelabs.com

Write a heartfelt letter on beautiful stationery, seal it, and share a private link that opens like a real envelope. Free, no sign-up.

## Features

- 60 occasions (18 of them festivals), each with its own greeting, sign-off and writing prompts
- 340 hand-reviewed stationery designs; you write right on the paper
- Emoji stickers you can drag, resize and remove
- Background music (48 free CC-BY / public-domain tracks, credited in the player) and voice notes up to 3 minutes
- Private link, passcode (PBKDF2, checked server-side), or a public open letter with comments and share buttons (X, LinkedIn, Facebook, WhatsApp)
- Scheduled reveal with a countdown, read-once letters that vanish after reading, expiry
- "My letters" dashboard for letters written on this device, owner page to edit, delete and see opens (no accounts)
- Abuse basics: rate limits, honeypots, reports with auto-hide after 3 reports, plain-text bodies (never HTML)

## Stack

SvelteKit 2 + Svelte 5, Tailwind 4 on Cloudflare Workers, with D1 (`DB`) for data and R2 (`AUDIO`) for music and voice notes.
Designs live in `src/lib/designs/catalog.json`; thumbnails are rendered with `node scripts/gen-design-thumbs.mjs`.
Music is uploaded with `node scripts/upload-music.mjs <dir> --remote --local`.

## Develop

```sh
cp .env.example .dev.vars   # RATE_LIMIT_SALT, and E2E_BYPASS_RATE_LIMIT=1 for local tests only
npm install
npx wrangler d1 migrations apply my-letter --local
npm run dev
```

## Test

```sh
npm run check      # svelte-check
npm run test:unit  # vitest
npm run test:e2e   # playwright (desktop + phone) on `wrangler dev`
```

## Deploy

```sh
npx wrangler d1 migrations apply my-letter --remote
npx wrangler secret put RATE_LIMIT_SALT
npm run deploy
```
