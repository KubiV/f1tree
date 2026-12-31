# F1 Family Tree (1950–2026)

An interactive web encyclopedia and visual family tree of Formula 1 teams and drivers, from the inaugural 1950 season through 2026.

**Live demo:** [f1tree.kubiv.cz](https://f1tree.kubiv.cz) · [f1tree.vercel.app](https://f1tree.vercel.app) · [rodokmen-tymu-f1.vercel.app](https://rodokmen-tymu-f1.vercel.app)

![F1 Family Tree (1950–2026) – main team timeline](docs/screenshots/timeline.png)

## Key Features

- **Team Timeline & Lineage (1950–2026)** – a clear timeline for every team across all rebrandings and ownership changes (e.g., *Toleman → Benetton → Renault → Lotus → Renault → Alpine*), featuring approximate car liveries for each year, championship title markers, and smooth zooming (slider, `Ctrl` + scroll wheel, touch pinch gestures).
- **Team & Season Detail** – overall record, Constructors' Championship finishing chart, car photo gallery with lightbox, technical specifications (engine, chassis, gearbox, power, weight, wheelbase, tyres), driver cards, and a race-by-race results table.
- **Driver Careers & Family Tree** – driver overview with search, filtering, and sorting (by achievements, debut season, race starts, or last name).
- **Current Season Live Hub & Customizable F1 Dashboard** – dedicated F1-app-style dashboard for the ongoing season featuring a live sync status pill, season progress bar, next-race countdown (or last-race podium), 6 key KPI cards, a customizable **In-app Widget Dashboard** (toggle, reorder, and resize 8 modular cards: Next Race + circuit SVG + `.ics` button, My Picks favorites tracker, Drivers Top 10, Constructors, Last Race podium, Top 5 title battle chart, On This Day in F1 History, and Teammate H2H), full Drivers & Constructors standings with gaps and last-5 form badges, race-by-race results & qualifying (`Q1`/`Q2`/`Q3`), teammate head-to-head comparisons, and a full season results matrix.
- **Settings Hub (`#nastaveni`)** – accessible via the `⚙` button in the header, bringing together F1 Dashboard customization, Web Push notification preferences, `.ics` calendar export, an interactive embeddable widget configurator, PWA install, custom image management, and JSON backup/restore of user settings and *My Picks*.
- **F1 Calendar (`.ics` & live `webcal://` feed)** – download an RFC 5545 `.ics` file for the full season or a single upcoming race (with selectable Race, Qualifying, Sprint, and Practice sessions and `VALARM` pre-start reminders), or subscribe to the live `/api/calendar.ics` feed in Apple Calendar, Google Calendar, or Outlook.
- **Embeddable Web Widgets (`widget.html`)** – lightweight standalone cards (`next-race` with circuit SVG, `standings-drivers`, `standings-teams`, `on-this-day`, and `team`) supporting `dark`, `light`, and `transparent` themes and all 5 languages, ready to embed via `<iframe>` in Notion, websites, Home Assistant, or OBS.
- **Web Push Notifications & PWA** – installable Progressive Web App (`manifest.webmanifest`, `sw.js`) with offline support and optional background Web Push reminders before Qualifying, Sprint, and Grand Prix starts via Vercel Serverless Functions + Upstash Redis.
- **Circuit Sketches** – our own SVG sketches for 33 circuits with switchable views: layout (corner numbers on/off), grandstands with names and the nearest corner, 2025 DRS zones, and 2026 Straight Mode zones (normal / low grip).
- **Season Browser & Statistics** – race-by-race championship progression and comprehensive historical statistics.
- **My Picks & Custom Images** – organize favorite teams and drivers into custom named sections on a shared timeline, reorder rows and sections via drag & drop or arrow controls (including moving items across sections), and upload custom driver portraits or team logos individually or in bulk (stored locally in the browser).
- **Multilingual Interface** – Czech (default), English (`en`), German (`de`), Spanish (`es`), and French (`fr`).
- **Dynamic Theming** – dark racing-inspired UI whose accent colors adapt to the selected team's car livery in a given season.

## Screenshots

### Team & Season Detail (Ferrari SF-24, 2024)
![Team and season detail – Ferrari SF-24](docs/screenshots/team-detail.png)

### Driver Family Tree & Careers
![Driver family tree 1950–2026 – World Champions](docs/screenshots/drivers.png)

### Season Progression & Championship Standings
![Championship progression and race results – 2024 Season](docs/screenshots/seasons.png)

## Tech Stack & Architecture

The frontend is built with pure **HTML, CSS, and Vanilla JavaScript** with no build step and no frontend runtime dependencies. Lightweight **Vercel Serverless Functions** (`/api/`) power the live `.ics` calendar feed and optional Web Push notifications (`web-push` + Upstash Redis REST API).

- Car photographs are loaded dynamically from **Wikimedia Commons**, driver portraits from **Wikipedia**, and team logos from **Wikidata** (with local caching in `localStorage`).
- Historical and current-season championship data is stored in optimized static JSON files in the `data/` directory (sourced from **F1DB**).
- The **Current Season** tab enriches local F1DB data live in the browser via the **Jolpica-F1 API** (`https://api.jolpi.ca/ergast/f1/`), fetching race schedules with UTC start times, race finishing times/gaps, grid deltas, fastest lap times, and qualifying sessions (`Q1`/`Q2`/`Q3`) with automatic fallback to local F1DB data when offline.

## Project Structure

```text
.
├── index.html      # Application markup and styles
├── app.js          # Application logic, timeline rendering, dashboard, settings, routing, and i18n
├── widget.html     # Standalone embeddable web widget page (iframe-ready)
├── sw.js           # Service Worker (offline caching + Web Push handlers)
├── manifest.webmanifest # PWA manifest and shortcuts
├── favicon.svg     # Application icon
├── icons/          # PWA app icons (192px, 512px, maskable, Apple Touch)
├── api/            # Vercel Serverless Functions (calendar.ics.js, push/*)
├── data/           # Static datasets (base.json, seasons.json, years.json, photos.json, circuits*.json)
├── docs/           # Screenshots for README
├── lang/           # Translations (de.json, en.json, es.json, fr.json)
├── scripts/        # Scripts to update F1DB data and build circuit sketches
├── .github/        # GitHub Actions workflows (weekly F1DB update + race-weekend push dispatch)
├── package.json    # Serverless dependency (web-push)
├── vercel.json     # Cache-Control and widget CSP headers on Vercel
└── .vercelignore   # Files excluded from Vercel deployment
```

## Running Locally

Because the app loads JSON data via `fetch`, serve the project root using any local HTTP server:

```bash
python3 -m http.server 8000
```

or with Node.js:

```bash
npx serve .
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Data Updates & APIs

The app combines **static F1DB datasets** (fast load, offline-ready, full 1950–2026 history) with **live client-side enrichment from Jolpica-F1** for the current season.

### 1. F1DB Static Data (GitHub Actions + Update Script)

- **Automatic weekly updates:** [`.github/workflows/update-f1db.yml`](.github/workflows/update-f1db.yml) runs every **Monday at 06:00 UTC** (after race weekends) and can also be triggered manually via `workflow_dispatch`. It fetches the latest release from the [F1DB GitHub Releases API](https://api.github.com/repos/f1db/f1db/releases/latest), downloads `f1db-json-splitted.tgz`, updates `data/base.json`, `data/seasons.json`, and `data/years.json` (preserving existing car photo mappings), and automatically commits and pushes if the F1DB version changed.
- **Manual updates:** You can run the updater script locally with Node.js:

```bash
node scripts/update-f1db.mjs                # fetch latest F1DB release and update current/new seasons
node scripts/update-f1db.mjs --force        # force regeneration even if F1DB version matches
node scripts/update-f1db.mjs --from 2026    # regenerate seasons from a specific year onward
node scripts/update-f1db.mjs --dir /path    # use a locally extracted f1db/package/data directory
```

### 2. Jolpica-F1 Live API (Current Season Tab)

When opening the **Current Season** tab (`#aktualni-sezona`), the browser queries the public, CORS-enabled [Jolpica-F1 API](https://api.jolpi.ca/ergast/f1/) (the Ergast F1 API successor, no API key required):

- `/{year}.json` – full race schedule with UTC timestamps for the live next-race countdown.
- `/{year}/last/results.json` & `/{year}/{round}/results.json` – finishing times/gaps, starting grid positions, positions gained/lost (`Δ`), and fastest lap times.
- `/{year}/{round}/qualifying.json` – `Q1`, `Q2`, and `Q3` qualifying classifications.

Live responses are cached in memory for 5 minutes (with a manual **Refresh live** button in the header). If the API is unreachable or rate-limited, the hub seamlessly falls back to the local F1DB files.

### 3. Circuit Sketches (manual)

`data/circuit-maps.json` (track, corners, pit lane, grandstands), `data/circuit-zones.json` (DRS and Straight Mode zones) and `data/circuit-shapes.json` (layouts of circuits without a detailed sketch, by season) are generated offline, not in the browser:

```bash
node scripts/build-circuit-shapes.mjs .circuit-cache/svg     # plain layouts of the other (mostly defunct) circuits
node scripts/build-circuit-maps.mjs .circuit-cache/raw      # downloads missing inputs, then builds the sketches
python3 scripts/build-circuit-zones.py .circuit-cache       # needs pymupdf and the FIA / OpenF1 inputs described in the script
```

Grandstands come from OpenStreetMap, so temporary stands are often missing. DRS zones are derived from qualifying telemetry (practice for Baku and Las Vegas) and are accurate to about ±20 m.

## Deployment on Vercel

The frontend requires no build step and deploys automatically on every push to `main`. `vercel.json` configures `Cache-Control` headers for `/data/`, `/lang/`, `/sw.js`, `/manifest.webmanifest`, and `/icons/`, plus `Content-Security-Policy: frame-ancestors *` for `/widget.html`.

### Live Calendar Feed (`/api/calendar.ics`)

Works out of the box with no configuration:

```text
https://f1tree.kubiv.cz/api/calendar.ics?year=2026&sessions=race,quali,sprint&alarm=30
```

Query parameters: `year`, `sessions` (comma-separated: `race`, `quali`, `sprint`, `practice`), and `alarm` (minutes before start, `0` to disable).

### Embeddable Widgets (`/widget.html`)

```text
https://f1tree.kubiv.cz/widget.html?type=next-race&theme=dark&lang=en
```

Query parameters:
- `type`: `next-race`, `standings-drivers`, `standings-teams`, `on-this-day`, or `team`
- `theme`: `dark`, `light`, or `transparent`
- `lang`: `cs`, `en`, `de`, `es`, `fr`
- `limit`: `1`–`10` (for standings widgets)
- `team`: team line ID (for `type=team`, e.g. `ferrari`)

### Web Push Notifications Setup (Optional)

To enable background Web Push notifications (`/api/push/vapid`, `/api/push/subscribe`, `/api/push/unsubscribe`, `/api/push/test`, `/api/push/dispatch`):

1. Connect **Upstash for Redis** via Vercel Marketplace (automatically adds `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`).
2. Generate VAPID keys once with `npx web-push generate-vapid-keys`.
3. Add the following Environment Variables in Vercel (**Settings → Environment Variables**) and redeploy:
   - `VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `VAPID_SUBJECT` (e.g. `mailto:you@example.com`)
   - `CRON_SECRET` (any strong random string)
4. In GitHub (**Settings → Secrets and variables → Actions**), add `PUSH_DISPATCH_URL` (e.g. `https://f1tree.kubiv.cz/api/push/dispatch`) and the same `CRON_SECRET` so [`.github/workflows/push-notifications.yml`](.github/workflows/push-notifications.yml) dispatches reminders every 15 minutes on race weekends (Fri–Sun).

## Data Sources & Licenses

- **Results, drivers, and team lineage:** [F1DB](https://github.com/f1db/f1db) database (CC BY 4.0).
- **Live current-season schedule, timings, and qualifying:** [Jolpica-F1 API](https://github.com/jolpica/jolpica-f1) (Ergast-compatible open F1 API).
- **Car technical specifications:** English Wikipedia (CC BY-SA 4.0).
- **Circuit centrelines:** [bacinger/f1-circuits](https://github.com/bacinger/f1-circuits) (MIT).
- **Layouts of defunct circuits:** [f1-circuits-svg](https://github.com/julesr0y/f1-circuits-svg) by julesr0y (CC BY 4.0), simplified.
- **Grandstands and pit lanes:** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL); the grandstand and pit data in `data/circuit-maps.json` is available under the same licence.
- **Corner number positions:** MultiViewer API, snapped to the centreline.
- **DRS zones:** [OpenF1](https://openf1.org) telemetry, 2025. **Straight Mode zones:** zone positions read from the FIA circuit maps, 2026.
- **Photographs:** Wikimedia Commons (author and license are credited directly alongside each image).

*Unofficial fan project not affiliated with Formula 1 or any of its teams. Built with the help of AI.*
