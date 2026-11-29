# SafeRoute Pune: Urban Safety Intelligence Operating System

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF.svg)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4.0-38B2AC.svg)](https://tailwindcss.com/)
[![MapLibre GL](https://img.shields.io/badge/MapLibre-Vector_Tiles-008080.svg)](https://maplibre.org/)
[![Express](https://img.shields.io/badge/Backend-Node.js_&_Express-000000.svg)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![PMRDA](https://img.shields.io/badge/Region-Pune_Metropolitan_Area-065f46.svg)](#)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdhruvtalnewar01%2FSafe-Route-Tech)

> **"The city is yours, walk without fear."**  
> Getting home shouldn't depend on guesswork, constant detours, or quiet fear. SafeRoute Pune combines live photometric street lighting, active commercial density, and collective community quorum with discreet stealth protection—empowering women commuters to navigate with verifiable clarity while driving accountability for municipal infrastructure.

---

## Visual Showcase & UI Tour

<p align="center">
  <img src="docs/assets/hero_centered_v3.png" alt="SafeRoute Pune Hero Overview" width="95%" />
</p>

<p align="center">
  <em>Figure 1: Full-viewport glasshouse commuter landing interface with zero marketing jargon and direct access to Pune safety intelligence.</em>
</p>

### Commuter Interface & Corridor Safety Navigation
| Clean HUD & Quick Action Bar | 30-Minute Footsteps & Audited Street Badges |
| :---: | :---: |
| <img src="docs/assets/panel_clean_fixed_header.png" alt="Clean Panel HUD" width="100%" /> | <img src="docs/assets/route_footsteps_and_badges.png" alt="Footsteps and Audits" width="100%" /> |
| *Two-tier header: unobstructed branding and 3-button safety action strip* | *Route cards with rolling footsteps strip ($k \ge 3$) and inline photo viewer* |

### Open Visual Street Audit & Collective Quorum
| Client-Side Photometry & Luminaire Analysis | 3-Tap Collective "Something Felt Off" Escalation |
| :---: | :---: |
| <img src="docs/assets/photo_audit_drawer_photometry.png" alt="Photo Audit Drawer" width="100%" /> | <img src="docs/assets/felt_off_3tap_quorum.png" alt="3-Tap Quorum Modal" width="100%" /> |
| *Instant canvas luminance calculation, lux estimation, and verifiable verdict* | *150m spatial cluster reaching 3/3 auto-escalation to Pune Police* |

### Authority Command Operations Center
| 1Hz Telemetry & Pinned Quorum Incident | Streetlight Photo Audits Stream & Lightbox |
| :---: | :---: |
| <img src="docs/assets/authority_escalated_alert_card.png" alt="Authority Command Stream" width="100%" /> | <img src="docs/assets/authority_photo_audits_tab.png" alt="Photo Audits Stream" width="100%" /> |
| *Real-time dispatch triage with deep-crimson alert cards and Damini squad tracking* | *Audit inspection feed with AI streetlight brightness bars and 1-click tickets* |

---

## The Urban Problem in Pune & PMRDA

Women pedestrians navigating Pune's rapidly expanding tech and educational hubs (Hinjawadi, Paud Road, Kothrud, SPPU Gate, Baner, Viman Nagar) face recurring systemic challenges:
1. **The Shortest-Path Bias:** Mainstream navigation engines optimize strictly for travel time or vehicular throughput, frequently routing pedestrians through unlit, isolated bypasses with zero open shops.
2. **Delayed Civic Action:** Broken streetlights and blind spots often take weeks to register on municipal grievance boards without verifiable evidence.
3. **The "Am I Overreacting?" Barrier:** Harassment and suspicious loitering often go unreported because individual commuters hesitate to trigger full emergency calls without definitive evidence.
4. **Phone Scrutiny Risks:** When an individual feels uncomfortable, unlocking a bright smartphone screen to check maps or call family can escalate threat visibility.

---

## The SafeRoute Pune Solution

SafeRoute Pune addresses these challenges through a unified, monorepo architecture:
- **Verifiable Visibility Routing:** Replaces generic safety assertions with empirical data—evaluating street lighting lux levels, active commercial establishments, CCTV coverage, and pedestrian footpaths.
- **Dual Synchronized Web Applications:**
  - **Commuter Web (`:3000`):** An intuitive glasshouse pedestrian HUD with zero-gap navigation, route comparison, conversational AI companion, and discreet emergency suites.
  - **Authority Command (`:3001`):** A real-time municipal command terminal with 1Hz live Damini patrol telemetry, auto-triaged incident streams, and one-click closed-loop dispatch.
  - **API Server & Realtime Core (`:4000`):** Real-time WebSocket hub, resilient SQLite datastore, spatial clustering engine, and multimodal OpenAI photometry pipeline.

---

## Core Unique Selling Propositions (USPs)

```mermaid
flowchart TD
    subgraph USPs ["SafeRoute Pune Core USPs"]
        A["📷 Open Visual Street Audit<br/>Canvas Photometry & Luminaire Detection"]
        B["⚡ 3-Tap Collective Quorum<br/>150m Spatial Clustering · Rolling 60m Window"]
        C["👣 30-Min Commuter Footsteps<br/>k >= 3 Anti-Stalker Privacy Floor"]
        D["🛡️ Phantom Shield Stealth Suite<br/>OLED Black Screen · Decoy Fake Call"]
        E["🚨 1Hz Telemetry & Closed Loop<br/>Live Damini Patrols · PMC Electrical Tickets"]
    end
```

### 1. Open Visual Street Audit (Computer Vision Photometry)
- **Canvas Image Pre-Processor:** Strips EXIF metadata client-side, compresses images to max 800px width, and calculates real-time photometric stats (`pixelMeanLuma`, `darkPixelRatio`, `brightSpotRatio`) with zero server latency.
- **Multimodal AI Analysis:** Evaluates street lighting quality, luminaire states (`working`, `flickering`, `broken`, `none_visible`), and verifiable conditions. Includes a deterministic mathematical fallback when external vision APIs are unreachable.
- **Automated Civic Ticketing:** Automatically issues `#PMC-ELEC-XXXX` municipal tickets when low-visibility hazards (< 40 lux) are audited.

### 2. 3-Tap Collective "Something Felt Off" Quorum Engine
- **Spatial Clustering:** Groups anonymous reports within a 150-meter Haversine radius over a rolling 60-minute window.
- **Progressive Escalation Ladder:**
  - **1/3 (Quiet Note):** Silently registered with supportive feedback; zero public panic.
  - **2/3 (Discreet Heads-Up):** Broadcasts an amber caution banner to nearby commuters; displays an amber caution ring on maps.
  - **3/3 (Auto-Escalation):** Automatically escalates to Authority Command (`:3001`); pins a high-priority incident card, triggers a synthetic Web Audio chime, and recommends Damini squad patrol dispatch.

### 3. 30-Minute Women Commuter Footsteps
- **Rolling Passage Telemetry:** Aggregates verified pedestrian passages over 30-minute intervals.
- **Anti-Stalker Privacy Floor ($k \ge 3$):** Corridors with fewer than 3 passages display as `"Quiet corridor · Low pedestrian volume"` to eliminate individual tracking. Corridors with 3 or more passages display an emerald badge: e.g. `"14 women commuters walked here in the last 30m"`.

### 4. Phantom Shield Stealth Decoy Suite
- **OLED Black Screen:** Full-screen power-conservation black display mimicking a locked phone.
- **Decoy Incoming Guardian Call:** Interactive Marathi/English incoming phone call screen (`आई / Family`) with audio synthesis.
- **Discreet Emergency Trigger:** Multi-tap corner activation dispatches coordinates silently to trusted contacts and the ERSS 112 queue.

### 5. 1Hz Authority Telemetry & Municipal Closed-Loop
- **Damini Squad Telemetry:** Simulates real-time patrol GPS coordinates at 1Hz over WebSockets.
- **Closed-Loop Resolution:** Authority actions (`dispatch_patrol`, `issue_pmc_ticket`, `resolve`) immediately sync back to commuter devices, dynamically updating route safety scores in real time.

---

## System Architecture

```mermaid
flowchart LR
    subgraph ClientLayer ["Client Presentation Layer"]
        COMMUTER["apps/commuter-web (:3000)<br/>React 19 · MapLibre · Tailwind v4"]
        AUTHORITY["apps/authority-web (:3001)<br/>React 19 · MapLibre · Operations Rail"]
    end

    subgraph ServiceLayer ["Application & Realtime Layer"]
        API["apps/api-server (:4000)<br/>Express · WebSockets · SQLite"]
        VISION["Multimodal Vision & Photometry<br/>OpenAI GPT-4o Vision + Local Fallback"]
        QUORUM["Quorum Spatial Engine<br/>150m Haversine Clustering"]
    end

    subgraph DataLayer ["Geospatial Core & Open Datasets"]
        DATA_PKG["packages/data<br/>TypeScript Geospatial Core"]
        PMC["Pune Municipal Corporation<br/>10 Wards · Public Transport · Commercial Density"]
        OSM["OpenStreetMap ODbL<br/>OpenFreeMap Vector Tiles · OSRM Routing"]
    end

    COMMUTER <-->|REST Routes & WebSockets| API
    AUTHORITY <-->|1Hz Telemetry & Triage Sync| API
    API --> VISION
    API --> QUORUM
    API --> DATA_PKG
    DATA_PKG --> PMC
    DATA_PKG --> OSM
```

---

## Monorepo Structure

```text
SafeRoute-Pune/
├── apps/
│   ├── api-server/           # Node.js + Express + WebSocket backend (:4000)
│   │   ├── src/
│   │   │   ├── db.ts         # In-memory + SQLite store, 150m clustering & footsteps loop
│   │   │   ├── openai.ts     # Multimodal photometry analysis & conversational AI
│   │   │   ├── routing.ts    # Multi-criteria safety scoring & corridor evaluation
│   │   │   ├── server.ts     # REST endpoints & HTTP routing
│   │   │   └── websocket.ts  # Real-time WebSocket broadcasting hub
│   ├── commuter-web/         # Public pedestrian safety web app (:3000)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── RouteSearchPanel.tsx       # Two-tier header, inputs & route cards
│   │   │   │   ├── StreetPhotoAuditDrawer.tsx # Canvas pre-processor & AI lighting gauge
│   │   │   │   ├── SomethingFeltOffModal.tsx  # 3-Tap collective quorum modal
│   │   │   │   ├── MapEngine.tsx              # MapLibre GL JS vector map with badges
│   │   │   │   └── PhantomShield.tsx          # OLED stealth screen & decoy suite
│   ├── authority-web/        # Municipal & Damini squad command portal (:3001)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── OperationsRail.tsx         # Real-time triage stream & audit feed
│   │   │   │   ├── CommandMap.tsx             # 1Hz patrol telemetry & warning rings
│   │   │   │   └── CivicTriageModal.tsx       # PMC electrical ticket & dispatch modal
├── packages/
│   └── data/                 # Shared TypeScript models, seeded audits & Pune POIs
│       ├── src/index.ts      # Core schemas, coordinates & route options
│       └── pune-visual-contributions.json
├── docs/
│   └── assets/               # High-resolution production screenshots
├── scripts/                  # Automated verification & test suites
├── .github/workflows/ci.yml  # Automated GitHub Actions build pipeline
├── .env.example              # Sanitized configuration template
└── README.md
```

---

## Quickstart & Local Installation

### Prerequisites
- **Node.js:** v18.0.0 or higher (v20+ LTS recommended)
- **npm:** v9.0.0 or higher
- **Modern Browser:** Chrome, Edge, Firefox, or Safari

### 1. Clone the Repository
```bash
git clone https://github.com/dhruvtalnewar01/Safe-Route-Tech.git
cd Safe-Route-Tech
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
```bash
cp .env.example .env
```
*(Note: OpenAI API key is optional. Calibrated deterministic fallbacks are fully operational out of the box).*

### 4. Build Monorepo Packages
```bash
npm run build --workspace=packages/data
npm run build --workspace=apps/api-server
npm run build --workspace=apps/commuter-web
npm run build --workspace=apps/authority-web
```

### 5. Launch the Full Stack
Open three terminal windows (or run concurrently):

```bash
# Terminal 1: Backend API & Realtime Hub (:4000)
npm run dev --workspace=apps/api-server

# Terminal 2: Commuter Web Application (:3000)
npm run dev --workspace=apps/commuter-web

# Terminal 3: Authority Command Portal (:3001)
npm run dev --workspace=apps/authority-web
```

Visit:
- **Commuter Web:** `http://localhost:3000`
- **Authority Command:** `http://localhost:3001`
- **API Health:** `http://localhost:4000/health`

---

## Deploy to Vercel (1-Click or CLI)

SafeRoute Pune is production-ready for deployment on **Vercel** with a pre-configured [`vercel.json`](./vercel.json) monorepo setup:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdhruvtalnewar01%2FSafe-Route-Tech)

- **Commuter Web:** Served at `/`
- **Authority Operations Rail:** Bundled and served at `/authority`
- **Serverless API:** Mounted via `@vercel/node` at `/api/*` and `/health`
- **Automated Fallback:** Real-time data gracefully falls back to resilient HTTP polling if serverless WebSockets are unavailable.

For step-by-step instructions, multi-project domain configuration, and environment variables, see the [Vercel Production Deployment Guide](./DEPLOY_VERCEL.md).

---

## REST & WebSocket API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Server status, WebSocket client count, and live statistics |
| `POST` | `/api/routes` | Computes scored corridor options (lighting, shops, transit, footsteps) |
| `POST` | `/api/routes/start` | Logs route passage for rolling 30-minute footsteps calculation |
| `GET` | `/api/contributions` | Retrieves visual streetlight photo audits |
| `POST` | `/api/contributions/image` | Processes canvas-stripped photo with photometric analysis |
| `PATCH`| `/api/contributions/:id/action` | Issues PMC electrical ticket or marks audit resolved |
| `POST` | `/api/felt-off` | Logs anonymous discomfort signal into 150m spatial cluster |
| `GET` | `/api/felt-off/clusters` | Retrieves active collective discomfort clusters |
| `GET` | `/api/reports` | Returns community hazard reports and active hotspots |
| `POST` | `/api/reports` | Submits civic hazard report with automatic PII scrubbing |
| `PATCH`| `/api/authority/hotspots/:id/action`| Executes dispatch, civic ticket, or resolution action |

### WebSocket Real-Time Events (`ws://localhost:4000`)
- `telemetry:tick`: Broadcasts 1Hz Damini squad coordinates and system KPIs.
- `contribution:new`: Syncs new visual street audits instantly across `:3000` and `:3001`.
- `felt-off:caution`: Emits 2/3 quiet amber caution advisory to nearby commuters.
- `felt-off:escalated`: Triggers 3/3 priority alert card in Authority Command.
- `footsteps:updated`: Refreshes rolling corridor pedestrian counts.

---

## Data Provenance & Ethics

- **OpenStreetMap:** Road network geometries, pedestrian footpaths, and place nodes are licensed under the Open Data Commons Open Database License (ODbL).
- **Pune Municipal Corporation (PMC):** Bus stops, street lighting data, commercial vendor registers, and ward boundaries adapted from PMC open data releases.
- **Privacy by Design:** Zero persistent personally identifiable information (PII) is stored. Device locations are aggregated into cell grids, camera uploads are stripped of EXIF metadata, and corridor footsteps enforce a strict $k \ge 3$ anonymity floor.

---

## Quality & Verification Summary

```text
[PASS] TypeScript Type-Check (@saferoute/data)          -> 0 errors
[PASS] TypeScript Type-Check (@saferoute/api-server)     -> 0 errors
[PASS] TypeScript Type-Check (@saferoute/commuter-web)   -> 0 errors
[PASS] TypeScript Type-Check (@saferoute/authority-web)  -> 0 errors
[PASS] Playwright End-to-End Test Suite                  -> 6/6 tests passed
[PASS] GitHub Actions CI Workflow Setup                  -> Verified
```

---

## License

This project is licensed under the [MIT License](./LICENSE).
