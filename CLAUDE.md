# Udomi Me Frontend

Free animal adoption platform (Croatia) — React 18 + TypeScript + Vite SPA, talking only to the sibling `udomi-backend` over REST (same origin, `/api`). Rebuilt 2026-10-27 on shadcn/ui.

## Commands

```bash
npm install
npm run dev        # Vite dev server on :3000 (set VITE_APP_BACKEND_URL)
npm run build      # tsc -b && vite build — run before calling anything done
npm run lint
npx prettier --write "src/**/*.{ts,tsx}"
```

## Stack

React 18 · Vite 5 · React Router 6 · TanStack Query 5 · React Hook Form + Yup · Axios · **shadcn/ui** (Radix primitives + Tailwind 3, components live in `src/_shared/ui/` — edit them freely) · lucide-react icons · sonner toasts · react-day-picker · i18next (hr default, en) · Google Maps keyless iframe embed (listing location, coords rounded to ~1 km; Caddy CSP in `/var/www/udomi-me/caddy/site.caddy` allows `frame-src https://www.google.com`) · Photon (komoot) for geocoding — **not Nominatim** (its policy forbids autocomplete). Fonts self-hosted via @fontsource (Google Fonts would be a GDPR issue). Sentry is opt-in and lazy-loaded (`VITE_SENTRY_DSN`).

## Architecture (Feature-Sliced-ish)

```
_app       providers, Routing.tsx (lazy pages + layout), AuthGuard (Protected/Guest/AdminRoute)
_entities  data + API hooks + small UI per domain: listing, user, messaging, notification, admin, resource(upload)
_features  use cases: auth (schemas, AuthLayout), listing-filters (URL state), listing-form (create/edit shared),
           listing-actions (report/adopt/contact/share/owner menu), shelter (application form)
_widgets   header (nav, bell, language), footer, notices (cookie, verify-email), listing-browser
_pages     one dir per page: hooks/useX.ts (all logic) + ui/X.tsx (render)
_shared    ui/ (shadcn + app primitives), lib/ (cn, format, errors, photon, monitoring)
```

Dependency direction `_app → _pages/_widgets → _features → _entities → _shared`. Use path aliases, never `../../`.

## Conventions that matter

- **Dates are DD.MM.YYYY everywhere** — `formatDate` in `_shared/lib/format.ts`, `DateInput` for entry.
- **Translations:** every user-facing string in both `src/locales/hr.json` and `en.json`. Croatian plurals need `_one/_few/_other`. Backend error codes (UPPER_SNAKE) map to `errors.<CODE>` via `errorMessage()`.
- **Browse filters live in the URL** (`_features/listing-filters/model/filters.ts`): friendly URL keys ↔ API params (`toApiParams`), same shape saved searches store.
- **FormField** wires label/aria to its child; when the real input is nested (Controller, Radix Select trigger) pass a render function `{(ctl) => <SelectTrigger {...ctl} />}`.
- Auth = httpOnly cookie; `useGlobalContext()` → `{ user, isLoggedIn, isAdmin }` from the `['me']` query. `user.verification_required` says whether the server enforces email verification (only when email sending is configured).
- Listing photos upload to the backend (`POST /api/upload`) before the listing is saved; the backend sweeps orphans daily.
- Lazy page chunks auto-reload once if a deploy removed them (`Routing.tsx`).
- **Moderation (backend `moderation.ts`):** listings carry `review_status`; owners see pending/rejected banners and badges, admins work the queue in the *Odobrenja* tab. The selling-words regex in `_features/listing-form/model/sale.ts` must match the backend's. Private users get no fee option. Adoption contact = questionnaire (`ContactOwnerDialog`); threads show `ApplicationCard` + a trust strip. `/safe-adoption` (+ printable `/safe-adoption/contract`, print CSS in `global.css`) is hardcoded per language like the legal pages.
- **Effects always use a block body** — `useEffect(() => { doThing(); }, [])`, never `useEffect(() => doThing(), [])`. The return value is treated as cleanup; Chrome 155+ returns a Promise from `window.scrollTo`, and returning it crashed every navigation (2026-10-27).
- **Admin posting for shelters:** `AdminImportPanel` (`_features/listing-form`) sits above the create form for admins: "post as" shelter picker (`?shelter=<id>` preselects; linked from the admin user sheet), source URL, and paste-a-post → `POST /admin/import/listing` → `setValue` into the form. Admins are treated as owners of shelter listings on the detail and edit pages. Shelter accounts + invite links: `ShelterDialogs.tsx` in the admin page. Footer "Buy me a coffee" shows once `DONATE_URL` in `AppFooter.tsx` is set.
- **Chat:** `MessageBubble` in `_pages/messages/ui/Messages.tsx` — reaction picker (smiley beside the bubble, double-click = ❤️), pills under the bubble, "Seen/Sent" under your last message. `useReactToMessage` updates the `['messages', id]` cache optimistically. `REACTIONS` mirrors the backend list.
- **Foster** (`listing_type: 'foster'`): `isPetProfile()`/`doneKind()` in `_entities/listing/model/types.ts` decide adoption-like fields and the adopted/reunited/placed wording; `/foster` page; the form offers the type to admins and verified shelters only.
- **Lost-pet poster:** `/animal/:id/poster` (`_pages/poster`) — A4 in mm units, QR via `qrcode`, tear-off strips; prints `#print-area` only, `@page` set inline.
- **Chat photos + blocking** in `Messages.tsx`/`useMessagesPage` (upload first, then send `image_url`); **shelter donations** `ShelterDonations` (`_entities/user/ui`, anchor `#doniraj`), admin `ShelterDonationsDialog`; **adoption follow-up** `AdoptDialog` adopter picker + `AdopterUpdateForm/View` (`_features/listing-actions`, anchor `#update`).
- **Dark mode (2026-10-31):** Tailwind `darkMode: 'class'`; dark tokens in `global.css` (`@media screen`, so prints stay light). `public/theme-init.js` (external — CSP blocks inline scripts) sets `.dark` before paint; `useTheme()` in `_shared/lib/theme.ts` (light/dark/system, localStorage `theme`); switcher in `AppFooter`. New tinted boxes (`bg-amber-50`, `bg-sage-50`, …) need a `dark:` variant.
- **Profile phone (2026-10-31):** `me.phone` (private, Settings → Profile). The create-listing form prefills contact phone (`phone` ?? `shelter_phone`) and email from the profile via `useListingForm({ contact })`; not for admins.
- Crashes caught by the ErrorBoundary are POSTed to `/api/client-errors` and land in the backend log: `cd /var/www/udomi-me && docker compose logs backend | grep client-error`. Check there first when a user reports "Ups, nešto je puklo".

## Two-factor login (2026-10-31)

`_entities/user/api/useTwoFactor.ts` (`useLogin2fa`, `useSetup2fa`, `useToggle2fa`). `useLogin` calls `onMfaRequired` when `/login` answers `{mfa_required}`; `Login.tsx` then shows the code step (also on `/login?mfa=1`, where the Google callback lands). Settings → `TwoFactorCard` (QR from the `qrcode` package plus the key as text). `Admin.tsx` shows a "turn on 2FA" gate instead of the panel while `me.totp_enabled` is false. `errorMessage()` maps server codes matching `^[A-Z][A-Z0-9_]+$` (digits allowed for `INVALID_2FA_CODE`).

## Testing

No unit tests. A Playwright UI run against the live site (41 checks: register, create listing, filters, messaging, report, settings, language, mobile) lived in the deploy session's scratchpad; recreate it for big changes rather than trusting tsc alone.
