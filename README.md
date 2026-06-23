# Coda — How to put it online (no coding, no cost)

Coda needs **no API key and no environment variables**, so it's free to host and
simple to deploy. Artist search uses MusicBrainz (a free, open music database) —
no signup or key required.

You'll use two free things: **GitHub** (stores the code) and **Vercel** (hosts it
live, gives you a free web address).

## Updating an app you already deployed
If you've deployed before and are just uploading new code:
1. Unzip the new project.
2. Go to your existing repo on github.com → **Add file → Upload files**.
3. Drag in **everything inside** the unzipped folder, let it overwrite, **Commit changes**.
4. Vercel redeploys automatically in ~2 minutes. Refresh your link.

## First-time deploy
1. **GitHub:** make a free account → **New repository** → name it `coda` → Create.
2. Click **"uploading an existing file"** → drag in everything inside the unzipped
   folder → **Commit changes**.
3. **Vercel:** sign up with GitHub → **Add New → Project** → Import `coda` →
   **Deploy** (don't change anything; no environment variables needed).
4. You get a free link like `coda.vercel.app`. That's your live site.

## What's in the app now
- A **landing page** at the home address, with a button into the app.
- The **logger** at `/app`: search any artist (live), add venue, city, country,
  date, ticket price, and show length (hours + minutes steppers).
- A **currency picker** (top right) — choose once, it's remembered.
- A **stats card** (shows, artists, cities, hours, spend) built to screenshot.
- A **passport** of countries and cities you've seen shows in.
- A **ticket-stub history** of every gig.
- Everything saves to the visitor's own browser. No accounts.

## Make it yours
- **Name:** `lib/config.ts` → `APP_NAME`.
- **Currencies:** `lib/config.ts` → `CURRENCIES`.
- **Google Analytics:** `app/layout.tsx` → replace `G-XXXXXXXXXX`, uncomment scripts.

## A note on artist search
Artist search uses MusicBrainz, which is free and needs no key. It can occasionally
be slow or briefly unavailable (it's volunteer-run). If that ever happens, you can
still type any artist name and use it as typed — logging never breaks.

## Still to come (Phase 2 — needs a bigger setup)
Accounts, following other people, and group chats per show. These need a real
database and moderation, best built once Coda proves people want it. The current
version exists to test exactly that, cheaply.
