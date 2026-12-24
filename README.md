# my letter

Send a personalized letter to express how you feel.

Write a heartfelt letter (an apology, a thank-you, a love letter, a goodbye), seal it, and share a private link that opens like a real envelope. Free, no sign-up.

## Features

- Six occasions, each with its own paper, type and writing prompts that start a sentence for you
- Live preview, draft autosave, six papers, elegant or handwritten style
- Envelope-opening reading experience, mobile-first, respects reduced motion
- Unguessable unlisted links, optional passcode (scrypt-hashed, checked server-side), optional expiry
- Private owner link to edit, delete and see whether it was opened (no accounts)
- Per-letter link-preview image (recipient name only, never the content)
- Abuse basics: rate limits, honeypot, report link with auto-hide after 3 reports, plain-text bodies (no HTML)

## Stack

SvelteKit 2 + Svelte 5, Tailwind 4, Supabase (Postgres), satori + resvg for OG images, deployed on Vercel.
All database access is server-side with the secret key. RLS is on with no public policies.

## Develop

```sh
cp .env.example .env   # fill in SUPABASE_URL, SUPABASE_SECRET_KEY, RATE_LIMIT_SALT
npm install
npm run dev
```

Database schema lives in `supabase/migrations`. Apply it with `supabase db push`, and regenerate types with `npm run db:types`.

## Test

```sh
npm run check      # svelte-check
npm run test:unit  # vitest
npm run test:e2e   # playwright (desktop + phone); uses the database from .env
```
