# studio.grimaldi.tv

Migration off Base44 → Vite/React + Supabase + Cloudflare Pages, same pattern
as grimaldi.tv. This is **phase 1** — the scaffolding, schema, auth, and all
17 Base44 functions are converted. What's left is mechanical (copying ~90
unchanged UI/page files) plus a handful of things only you can do (live
credentials, a new Supabase project, data migration).

## What's done in this pass

- `supabase/schema.sql` — full Postgres schema for all 9 studio entities
  (streams, stream_chats, sync_state, sponsors, clips, blog_posts,
  podcast_notes, studio_episodes, funny_photos) + profiles/RLS.
- `src/api/base44Client.js` — Supabase-backed compatibility shim. Same
  `base44.entities.X.list/filter/create/update/delete` interface the
  existing page code already calls, so page components mostly don't need
  to change. Insert does **not** chain `.select().single()` — that's the
  RLS-hang bug we hit on grimaldi.tv, avoided here from the start.
- `src/lib/AuthContext.jsx` + `src/pages/Login.jsx` — this app is
  login-gated end to end (unlike grimaldi.tv, which is public). Base44 used
  to host the login screen externally; now it has to live in the app itself.
- All 17 Cloudflare Pages Functions under `functions/api/functions/`,
  converted from the Base44 Deno functions:
  - 6 Cloudflare Stream functions (create/get/list/delete/set-recording/
    rekey) — straight port, same Cloudflare API, just reads env vars
    Cloudflare-Pages-style instead of `Deno.env.get`.
  - `syncStreamToGoogleCalendar` — **needs a new OAuth setup**, see below.
    Base44 handled Google auth via its built-in "connectors" feature;
    that's gone, so this refreshes an access token from a stored refresh
    token on each call.
  - 7 grimaldi.tv cross-posting functions (publish/update/delete episode,
    publish photo, fetch episodes, fetch photos, cleanup orphans) —
    **rewritten to hit grimaldi.tv's Supabase REST API instead of its old
    Base44 API**, which no longer exists. Table/column names in these are
    written from the Base44 field list, not a live check — confirm against
    grimaldi.tv's actual `episodes` / `photo_gallery` table names before
    trusting them.
  - `importRumble2023Playlist` / `importRumble2024Playlist` /
    `importRumbleEpisodes` — these were one-time seed scripts (hardcoded
    episode lists), not ported. That data should already be live in the
    Episode entity; migrate it like everything else below rather than
    re-running these.

## What's NOT done yet (next session)

1. **Copy the unchanged files.** ~47 shadcn `src/components/ui/*` files, the
   feature components (`ChatBox`, `PodcastNotes`, `ShowNotes`,
   `LiveMonitorPanel`, `StreamCard`, etc.), and the page files (`Dashboard`,
   `Analytics`, `ClipFactory`, `ContentEngine`, `Episodes`, `Live`,
   `LiveControl`, `Schedule`, `Settings`, `Blog`, `Notes`, `FunnyPhotos`,
   `SponsorVault`, plus the currently-unrouted `PremiumStream`,
   `SaturdayStream`, `WatchPremium`, `WatchSaturday`). These are pure
   React/Tailwind — no Base44-specific code — and go through unchanged.
2. **Data migration.** Pull live rows for all 9 entities the same way we did
   for grimaldi.tv's 35 episodes/146 photos/etc., generate INSERT SQL, run
   it against the new Supabase project.
3. **A new Supabase project** for studio.grimaldi.tv (don't reuse
   grimaldi.tv's — these are separate apps with separate data).

## Photo upload (added)

`src/pages/FunnyPhotos.jsx` now has a working file-picker upload — pick a
photo, it uploads to Supabase Storage and gets the public URL for you
automatically, then pushes it straight to grimaldi.tv's photo gallery via
`publishPhotoToGrimaldi`. No more manually typing/pasting a URL. Added
"Photos" to the nav in `Layout.jsx` so it's actually reachable (it existed
in the Base44 app but had no nav link).

One setup step this needs: create a **public** Storage bucket named
`uploads` in the new studio Supabase project (Storage → New bucket →
public). That's what `base44Client.js`'s `UploadFile` writes to.

## Environment variables you'll need to set

**Cloudflare Pages → Settings → Environment variables:**

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | studio's own new Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | studio's own Supabase anon key |
| `SUPABASE_URL` | same, for server-side functions |
| `SUPABASE_ANON_KEY` | same |
| `SUPABASE_SERVICE_ROLE_KEY` | studio's service role key (functions only, never exposed client-side) |
| `CLOUDFLARE_ACCOUNT_ID` | same value as before, from Base44 |
| `CLOUDFLARE_STREAM_API_TOKEN` | was `cloudflare_API_TOKEN` in Base44 — same token |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | new — see below |
| `GOOGLE_CALENDAR_REFRESH_TOKEN` | new — see below |
| `GRIMALDI_SUPABASE_URL` | grimaldi.tv's Supabase project URL (cross-posting) |
| `GRIMALDI_SUPABASE_SERVICE_KEY` | grimaldi.tv's service role key — **rotate the old exposed Base44 key on that side too if you haven't** |

### Google Calendar OAuth (replaces Base44's connector)

Base44 handled this for you. Now you need a one-time setup:
1. Google Cloud Console → create/reuse an OAuth client (Web application).
2. Get a refresh token via the OAuth playground or a short local script,
   scoped to `https://www.googleapis.com/auth/calendar`.
3. Drop `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and the refresh token
   into Cloudflare Pages env vars.

I can walk you through this step by step when you're ready — it's a
5-minute one-time thing, not something to solve blind right now.

## Next session

Say the word and I'll pull the remaining ~90 files verbatim from Base44,
zip the complete project, and we'll do the Supabase schema run + data
migration + deploy — same choreography as grimaldi.tv.
