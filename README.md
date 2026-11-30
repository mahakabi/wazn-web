# wazn-web

The whole of Wazn on the web: the **member site** (find a gym, book, pay, show the code), the
**gym portal** and the **admin dashboard** — Next.js 16 (App Router) + TypeScript + Tailwind CSS 4.
English first, full Arabic (RTL), mobile-first. Talks only to `wazn-api`.

| Route                   | What                                                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `/`                     | Landing page (members + gyms), "List your gym" form → `POST /v1/partner-requests`                                   |
| `/gyms`                 | Members: map + list of gyms by city or "use my location", filters (women/men, length, offers)                       |
| `/gyms/[id]`            | Gym page: cover, bio, branches, every plan with its real cost, reels & photos                                       |
| `/book/[planId]`        | Lock the price (first name + mobile) → 15-minute hold                                                               |
| `/bookings/[id]/pay`    | Coupon, mada / Apple Pay / card (test mode), pay                                                                    |
| `/bookings/[id]`        | The code + QR for the desk, copy, share link, cancel & refund                                                       |
| `/bookings`, `/account` | My bookings, profile, sign out                                                                                      |
| `/login`                | One sign-in for everyone (email code): members → bookings, staff → portal, admin → dashboard                        |
| `/admin/*`              | Wazn admin: partner requests, gyms, price checks, offer review, bookings, payouts, reports, settings                |
| `/portal`               | Overview: followers, page & reel views, paid bookings, conversion, payout, daily charts, top posts, recent bookings |
| `/portal/check-in`      | Front desk: verify a WZ code, see it's paid, check the member in                                                    |
| `/portal/bookings`      | Bookings by status, CSV export                                                                                      |
| `/portal/profile`       | Gym page: cover, logo, bio (EN/AR), Instagram, brand color, live preview                                            |
| `/portal/posts`         | Upload reels (MP4 + poster captured in the browser) and photos; delete                                              |

Pages a role can't use are hidden and redirect: owner = everything; branch manager = no page
editing; front desk = check-in only.

## Setup (Windows / PowerShell)

Needs Node 24.9+ and `wazn-api` running on port 3000 (with `npm run db:seed` for demo data).

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev            # http://localhost:4000
```

Sign in at http://localhost:4000/login as `owner@pulse.test` (codes arrive in Mailpit,
http://localhost:8025). Other seed logins: `owner@lumina.test`, `owner@flow.test`,
`owner@summit.test`, `owner@nour.test`, `hittin.manager@pulse.test`, `malqa.desk@pulse.test`.

## Deploy (permanent link)

`Dockerfile` builds the site; the `wazn-deploy` folder runs it with the API, database and HTTPS on
one server (`sudo ./install.sh`). See its README.

## Share a demo link

Anyone with the link can use the site from their phone; nothing to install. Run everything on
your machine, then open a free Cloudflare quick tunnel to the web server only (the API stays
private: pages, forms and `/media/*` all go through the site).

1. wazn-api `.env`: add `DEMO_OTP_CODE=123456` (testers can't open your Mailpit, so every sign-in
   code becomes 123456; still single-use and rate-limited; the API refuses it in production).
   Restart the API.
2. wazn-web `.env.local`: `NEXT_PUBLIC_DEMO_OTP_CODE=123456` (shows the code on the sign-in page).
   Don't set `NODE_ENV` there.
3. `npm run build` then `npm run start` (port 4000).
4. `winget install --id Cloudflare.cloudflared` once, then
   `cloudflared tunnel --url http://localhost:4000`. Share the `https://….trycloudflare.com`
   link it prints. The link lives as long as that window and your laptop stay on.

For a permanent address, deploy wazn-web (e.g. Vercel) and wazn-api + Postgres/PostGIS + Redis
(e.g. Railway or Render), set `API_URL` to the API's address, and add the site's host to
`PUBLIC_HOSTS`.

## Scripts

| Script                            |                                            |
| --------------------------------- | ------------------------------------------ |
| `npm run dev` / `build` / `start` | Next.js on port 4000                       |
| `npm run lint`                    | ESLint (next core-web-vitals + TypeScript) |
| `npm run typecheck`               | `tsc --noEmit` (strict)                    |
| `npm test`                        | Vitest unit tests                          |
| `npm run format`                  | Prettier                                   |

## Env

| Var                         |                                                                        |
| --------------------------- | ---------------------------------------------------------------------- |
| `API_URL`                   | wazn-api for the Next.js server (never sent to the browser)            |
| `NEXT_PUBLIC_DEMO_OTP_CODE` | Demo only: shows the fixed sign-in code (match `DEMO_OTP_CODE` in API) |
| `PUBLIC_HOSTS`              | Public hosts allowed to submit forms (default `*.trycloudflare.com`)   |

## How it's built

```
src/
  app/                 thin route files: (marketing)/, (auth)/login, (gym)/portal/*, api/portal/* (upload proxy)
  proxy.ts             guards /portal: refreshes the session before render, else → /login
  features/
    landing/           sections, partner form + server action
    auth/              sign-in server actions (email → code → httpOnly cookies), login form
    portal/            api/ (server fetchers, actions, types), components/, lib/ (format, upload forwarding)
  components/ui/       Button, Card, Field/Input, Alert, Logo — built from the design tokens
  lib/                 env (zod), server API client, session (cookies, JWT expiry, refresh), i18n (en/ar)
```

- **Session**: the API's access/refresh tokens live in httpOnly cookies. `proxy.ts` refreshes
  them before portal pages render (rotating the refresh token); server actions and the upload
  route refresh on demand. The browser never sees a token.
- **Uploads** go through a route handler (`/api/portal/*`) that streams the multipart body to the
  API, so videos aren't limited by the server-action body size. The API checks the real file
  type from its bytes.
- **i18n**: `en.ts` is the source of truth; `ar.ts` is typed against it, so a missing Arabic string
  is a type error. Numbers and prices always use Latin digits (DM Sans).
- **Tokens**: the design system's colors, radii and fonts are Tailwind theme variables in
  `app/globals.css`.
