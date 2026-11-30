# RALLY COACH — Phase 01 frontend

A commercial-grade, mobile-first frontend for a racket-sport motion analysis product. Built with Nuxt 3, Vue 3
(Composition API), TypeScript, Tailwind CSS, Pinia, Chart.js, three.js and anime.js.

The interface is complete end to end: authentication, seven-step onboarding, the capture → quality check →
processing → report flow, progress analytics, rankings, coaching, training, subscription management, profile,
settings, notifications, help and legal pages. All analysis, coaching and billing output is **clearly labelled
demonstration data** — no engine, payment provider or AI coach is connected in this phase.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Nuxt 3 (SSR, `srcDir: app/`) |
| UI | Vue 3 `<script setup>`, TypeScript (strict) |
| Styling | Tailwind CSS + design tokens in `app/assets/css/main.css` |
| State | Pinia stores (`app/stores`) |
| Charts | Chart.js via `vue-chartjs` (client-only) |
| Motion | anime.js directives + three.js hero scene |
| Icons | Lucide (`lucide-vue-next`) through `AppIcon` |
| PWA | `@vite-pwa/nuxt` (manifest, icons, offline shell, install prompt) |

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run preview    # serve the production build
npm run typecheck  # vue-tsc, no errors expected
```

Node 20+ recommended. The dev server binds to `0.0.0.0` when passed `--host 0.0.0.0` for remote previews.

## Demo account

Any email plus an 8+ character password signs in locally (no auth API). The primary reviewer account:

- **Email:** `alex@rallycoach.app`
- **Password:** `Rally2026!`

Auth pages also expose a "Use demo credentials" helper.

## Routes

| Area | Route |
| --- | --- |
| Marketing | `/`, `/pricing`, `/sports`, `/help`, `/legal/terms`, `/legal/privacy` |
| Auth | `/auth/login`, `/auth/signup`, `/auth/verify`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/success` |
| Onboarding | `/onboarding` (7 steps) |
| Dashboard | `/dashboard` |
| Analysis flow | `/analyze` → `/analyze/camera` → `/analyze/review` → `/analyze/processing` → `/analysis/:id` |
| Library | `/video` |
| Progress | `/progress`, `/training` |
| Competition | `/rankings`, `/players/:username` |
| Coaching | `/coach` |
| Subscription | `/subscription`, `/subscription/plans`, `/subscription/billing` |
| Account | `/profile`, `/settings` (`?tab=profile|security|notifications|privacy|appearance|integrations`) |
| Notifications | `/notifications` |
| Internal | `/admin` (protected, demo analytics) |

Protected routes are guarded by `app/middleware/auth.global.ts`; unauthenticated visitors are redirected to
`/auth/login?redirect=…`.

## What is simulated (and labelled)

- **Analysis**: the processing screen runs a staged local simulation; results come from fixtures in
  `app/data/demo/`. Reports carry `isDemo: true` and engine `demo-fixture-v0.1`. No clip is uploaded — video stays in
  the browser.
- **Coaching**: replies are static previews. The coach screen states that no model is connected, and each reply is
  marked "Preview · not AI-generated".
- **Payments**: selecting a plan applies local demo state only. No card data is collected, and the UI says
  "No payment provider" on every billing surface.
- **Rankings / notifications / training**: demonstration fixtures, separated from any "verified" concept.
- **Invoice download**: produces a plain-text summary locally, not a fake PDF.

## Project structure

```
app/
  assets/css/main.css        design tokens, base styles, motion utilities
  components/
    common/                  design-system primitives (buttons, cards, inputs, tabs…)
    analysis/                sport/stroke pickers, camera recorder, player, skeleton, trajectory
    charts/                  LineChart, BarChart, Sparkline, PerformanceChart
    dashboard/               quick actions, recent analyses, subscription + coach + training summaries
    subscription/            plan card, comparison table, interval toggle, checkout modal
    navigation/              sidebar, bottom nav, mobile header, user menu
    three/                   HeroScene (three.js)
  composables/               auth, theme, responsive, video, analysis flow, camera, motion, toast
  config/                    sports, plans, navigation, pipeline, icons, app config
  data/demo/                 all demonstration fixtures
  layouts/                   default, auth, dashboard, onboarding
  middleware/                global auth guard
  pages/                     routes listed above
  plugins/                   motion directives, PWA install, Chart.js registration
  stores/                    auth, user, analysis, subscription, notification, onboarding, coach, ui
  types/                     domain model
app/public/
  icons/                     PWA + favicon assets
  images/                    report thumbnails (illustrative sports photography)
```

## Design

Deep charcoal (`#080B0D`) and navy surfaces, electric lime (`#D4FF54`) accent, hairline borders, muted grey type.
Dark and light themes are both supported (`useTheme`). Layouts are mobile-first (320–430 px) with a fixed bottom
tab bar and sheet-based navigation; desktop gets a sidebar and content-first workspace.

Motion: a lazy three.js hero (tennis ball, wireframe shell, motion trail, pointer parallax), scroll reveals and card
tilt via anime.js directives, count-up KPI values and animated pipeline/trajectory visuals. All motion respects
`prefers-reduced-motion` and degrades to static layouts on the server.

## Backend integration points

`app/config/app.ts` documents the intended API surface (`apiReadiness`). When a backend exists, replace the demo
helpers in the stores/composables with `useApi()` calls:

1. `POST /auth/*` — sessions, verification, password reset
2. `POST /analyses` + job polling — capture upload and processing stages
3. `GET /analyses/:id` — report payload (metrics, joints, phases, findings, pose frames)
4. `POST /coach/messages` — grounded coaching replies
5. `GET /rankings`, `GET /players/:username` — verified standings
6. `GET/POST /subscriptions`, `/invoices` — plan state, credits, billing history and a real payment provider
7. `GET/PATCH /notifications`, `/profile`, `/settings` — read state, profile and preferences

Interfaces already render loading, empty, unavailable and error states so these swaps do not require layout changes.

## Known limitations

- No backend, no auth provider, no payments, no AI engine; everything in `app/data/demo` is fixture data.
- Video analysis runs entirely client-side for demonstration; nothing is uploaded or persisted across devices.
- Profile edits, notification read state and theme persist in `localStorage` only.
- `/admin` is a demo view without role-based access control.
- Legal pages are product-preview documents, not final legal copy.
- Invoice downloads are plain-text summaries.
