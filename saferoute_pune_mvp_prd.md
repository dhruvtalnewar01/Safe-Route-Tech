# Product Requirements Document (PRD): SafeRoute Pune — Urban Safety Intelligence OS

| Field | Specification |
| :--- | :--- |
| **Product Name** | SafeRoute OS (Pune Metropolitan Region Launch) |
| **Version** | 2.0 (Dual-Localhost Live MVP) |
| **Deployment Topology** | Monorepo: Commuter Web (`localhost:3000`) + Authority Command (`localhost:3001`) + Shared Realtime Core (`localhost:4000`) |
| **Target City** | Pune & Pimpri-Chinchwad Metropolitan Region, Maharashtra, India |
| **Core Stack** | React 19 + TypeScript + Tailwind CSS v4 + DaisyUI v5 + MapLibre GL JS + Node.js/Express + WebSocket (`ws`) + SQLite + OpenAI API |
| **Design Language** | Porcelain-White Liquid Glass (Synthesized from `ui-ux-pro-max-skill`, `taste-skill`, `daisyui`, and `unslop`) |

---

## 1. Problem Statement & Core Product Mandate

Women and gender-diverse commuters make daily route decisions without reliable, street-level visibility into lighting conditions, active public areas, accessible transport, or recurring local hazards. Existing safety apps fail because they rely on overt panic buttons during active danger, static unverified maps, and one-way reporting with zero institutional follow-through.

**SafeRoute** solves this with a privacy-conscious, 100% software-based, closed-loop platform spanning two synchronized web applications:
1. **SafeRoute Commuter (`http://localhost:3000`):** Empowers commuters with explainable, lighting- and activity-weighted route advisories, discreet zero-glare stealth escalation (**Phantom Shield**), and structured multilingual condition reporting with strict expiry dates.
2. **SafeRoute Command (`http://localhost:3001`):** Equips civic bodies (PMC, PCMC), law enforcement (Pune Police Damini Squads), campuses, and IT park employers with a live 1-second updating operational map, anonymized hazard triage, SLA ticket tracking, and patrol dispatch tools.

**Non-Negotiable Safety & Ethics Principles:**
* **Never Claim Guaranteed Safety:** Never label any route "100% Safe" or "Guaranteed Safe." Display verifiable environmental evidence (lighting percentage, open shops, verified help points, active hazard count).
* **Mandatory Report Expiry & Moderation:** Every incident or infrastructure report carries an automated Time-to-Live (TTL) expiry date and automated PII/defamation scrubbing.
* **Privacy & Anti-Weaponization:** Zero personal reporter data appears on institutional dashboards. All institutional layers apply $k$-anonymity ($k \ge 15$) and Differential Privacy principles; client-side evidence uses user-controlled retention timers.

---

## 2. System & Monorepo Architecture

```text
saferoute-pune/
├── package.json                  # Root workspaces + concurrently dev runner
├── .env                          # OPENAI_API_KEY, OPENAI_MODEL
├── packages/
│   └── data/
│       ├── pune-places.json          # 60+ authentic Pune landmarks, colleges, IT parks, Metro stops
│       ├── pune-lighting-cells.json  # VIIRS luminance + passive ALS lux + open-shop density grid
│       ├── pune-hotspots.json        # Seeded infrastructure & time-decaying hazard nodes
│       ├── pune-help-points.json     # Overpass-fetched pharmacies, hospitals, police chowkies
│       └── pune-fallback-routes.json # Pre-baked GeoJSON route backups if OSRM throttles
├── apps/
│   ├── api-server/               # http://localhost:4000 (REST + ws://localhost:4000 + SQLite)
│   ├── commuter-web/             # http://localhost:3000 (Women & Commuter App)
│   └── authority-web/            # http://localhost:3001 (Civic, Campus & Police Command)
```

---

## 3. Functional Requirements — App 1: Commuter Web (`localhost:3000`)

### 3.1 Full-Viewport Porcelain-White Pune Map & Destination Search
* **Map Engine:** `maplibre-gl` rendering OpenFreeMap's crisp white vector style (`https://tiles.openfreemap.org/styles/positron`) with an optional 3D buildings toggle (`https://tiles.openfreemap.org/styles/liberty`), centered on Pune (`[73.8567, 18.5204]`, zoom `12.6`, bounded to Pune Metropolitan Region).
* **Floating Liquid Glass Search Capsule (Top-Left):**
  * **Origin & Destination Inputs:** Instant dropdown autocomplete powered by `pune-places.json` (zero latency) with automatic live Nominatim geocoding fallback bounded strictly to Pune.
  * **Quick Demo Route Presets:** 1-click corridors (e.g., *FC Road to Kothrud*, *Hinjawadi Phase 2 to Wakad*, *SPPU Main Gate to Aundh*, *Viman Nagar to Koregaon Park*).
  * **User Preference Chips:** `Well-Lit Streets`, `Active Shops`, `Transit Hubs`, `Accessible Footpaths`.
  * **Time-of-Travel Simulator:** Toggle between `Live Now` and `Late Night (11:30 PM)` to dynamically recalculate lighting and open-shop weights in real time.

### 3.2 Multi-Route Corridor Grading & Explainable Scoring
Every candidate route returned by OSRM (2 to 3 street-following alternatives) is segmented and scored via the composite edge-cost function:

$$C(e, t) = w_d \cdot D(e) + w_l \cdot \big(1 - L(e, t)\big) + w_a \cdot \big(1 - A(e, t)\big) + w_h \cdot H(e, t) + w_p \cdot \big(1 - P(e)\big)$$

Where $D(e)$ is normalized travel time, $L(e,t)$ is fused lighting luminance, $A(e,t)$ is active open commercial/transit density, $H(e,t)$ is time-decayed verified hazard severity, and $P(e)$ is footpath/accessibility continuity.

* **Graduated Semantic Route Shading:**
  * **Highest-Visibility Corridor:** Deep Forest Green (`#065f46`) core with Emerald halo (`#10b981`) — labeled *"Recommended: High-Visibility Corridor"*.
  * **Moderate Corridor:** Burnished Amber (`#d97706`) — labeled *"Moderate Visibility — Partial Lighting"*.
  * **High-Caution / Low-Lighting Corridor:** Dark Crimson (`#7f1d1d`) core with Red warning casing (`#dc2626`) — labeled *"Caution: Low-Lighting & Active Hazard Flags"*.
* **Dual-Encoded Advisory Cards:** Pair color with crisp `lucide-react` icons, exact metrics (`91% Lit · 14 Open Shops · 2 Help Points · +3 min`), and a concise OpenAI-generated explanation.

### 3.3 Community Condition & Incident Reporter
* Floating Liquid Glass trigger (`Report Condition`) opens a clean slide-over drawer.
* Supports structured hazard chips (*Broken Streetlight*, *Dark Bus Stop*, *Broken Footpath*, *Harassment / Loitering*, *Blind Underpass*), click-to-pin map coordinates, and natural-language voice/text input in **Marathi, Hindi, or English**.
* `POST /api/reports` runs OpenAI structured extraction, redacts any PII/names/vehicle numbers, assigns a mandatory expiry TTL (`24h` to `30d`), persists to SQLite, broadcasts via WebSocket, and immediately re-scores affected corridors on `localhost:3000` while alerting `localhost:3001`.

### 3.4 Phantom Shield — Stealth Black-Screen & Decoy Suite (Hero USP)
* Activated via a discreet HUD toggle (`Stealth Mode`) or `Shift + B`.
* **Dual Camouflage:** Full-viewport pure OLED Black (`#000000`) screen mimicking a locked/off phone, plus a 1-tap toggle to an interactive **Decoy Calculator**.
* **Hidden Corner Double-Tap Zones (450ms cadence guard):**
  * **Bottom-Left Corner Double-Tap:** Silently generates an encrypted, auto-expiring Trusted-Contact live tracking link (`POST /api/checkin`), flashes an ultra-subtle 3px emerald corner pixel for tactile feedback, and records a hash-stamped log.
  * **Bottom-Right Corner Double-Tap:** Silently fires an **ERSS 112 / Damini Priority Distress Packet** (`POST /api/sos`) that immediately triggers a pinned crimson alert on `localhost:3001`, locks an entry into the user's local **Zero-Knowledge Evidence Vault**, and offers a 1-tap **AI Guardian Call** (realistic incoming call screen playing calm Marathi/Hindi/English reassuring voice audio).
* **Presentation & Retention Controls:** Press `H` to toggle a subtle dashed "Demo Zone Guide" for judges (hidden by default); press `Esc` or triple-tap top-center to exit. Include a **Privacy & Vault Drawer** with `24h`, `7d`, and `Instant Wipe` controls.

---

## 4. Functional Requirements — App 2: Authority Command (`localhost:3001`)

### 4.1 Full-Viewport Live 1-Second Updating Pune Operational Map
* Porcelain-white MapLibre map covering Pune Metropolitan Region with a **1Hz (`1000ms`) WebSocket Telemetry Stream** (`telemetry:tick`):
  * **Pulsing Red Hotspot Clusters:** Dark crimson to bright red intensity scaled by severity, recency, and corroboration count.
  * **Dark Streetlight Corridor Overlays:** Highlights unlit stretches from VIIRS + ALS lux drops + community reports.
  * **Verified Safe Help Points:** 24x7 medical stores, police chowkies, hospitals, and Pune Metro stations.
  * **Live Simulated Damini Squad Patrol Units:** Smoothly patrol key Pune arterial roads (FC Road, JM Road, Baner Road, Paud Road, Nagar Road, Hinjawadi) and visibly reroute when dispatched.

### 4.2 Real-Time Operations Rail & Closed-Loop Civic Resolution
* Floating Right **Liquid Glass Operations Panel**:
  * **Header Telemetry Bar:** Live IST 1-second clock + `WS LIVE · 1Hz` heartbeat indicator + `k-Anonymity (k >= 15) · Zero PII` compliance badge.
  * **4 Impact KPI Cards:** `Active Hotspots`, `Verified Reports Resolved`, `Median Time-to-Action`, `Commuter Confidence Index`.
  * **Chronological Triage Stream:** Separates `ERSS 112 Distress Alerts` (pinned top), `Verified Commuter Reports`, and `OSINT Priors (r/pune · Needs Verification)`.
* **OpenAI Civic Action Card & Cross-Localhost Sync:**
  * Clicking any hotspot fetches an OpenAI-generated **Patrol & Infrastructure Brief** (root cause, nearby transit/college impact, responsible municipal department).
  * **Action 1 (`Dispatch Damini Patrol`):** Routes nearest patrol marker toward the hotspot.
  * **Action 2 (`Issue PMC Work Order`):** Generates SLA ticket ID (`PMC-2026-XXXX`) and starts Time-to-Action tracking.
  * **Action 3 (`Mark Hazard Resolved`):** Updates SQLite status to `resolved`, increments `Verified Reports Resolved`, and broadcasts `hotspot:resolved` over WebSocket so **affected roads on `localhost:3000` immediately turn from red back to green**.

---

## 5. Backend API & WebSocket Specification (`localhost:4000`)

| Endpoint / Channel | Method | Function |
| :--- | :--- | :--- |
| `/health` | `GET` | Server readiness, SQLite status, active WebSocket client count |
| `/api/places?q=` | `GET` | Instant search over `pune-places.json` + cached Nominatim Pune fallback |
| `/api/routes` | `POST` | Proxies OSRM multi-route alternatives, scores segments, returns colored GeoJSON + OpenAI narrative |
| `/api/reports` | `GET / POST` | Lists active non-expired hotspots; ingests new reports with OpenAI PII redaction & TTL |
| `/api/checkin` | `POST` | Logs discreet Phantom Shield Trusted-Contact check-in & returns ephemeral share URL |
| `/api/sos` | `POST` | Logs Priority ERSS 112 distress event & broadcasts `sos:alert` to `localhost:3001` |
| `/api/authority/brief` | `POST` | Generates OpenAI patrol/infrastructure action brief for a selected hotspot |
| `/api/authority/hotspots/:id/action` | `PATCH` | Executes `dispatch_patrol`, `issue_pmc_ticket`, or `resolve` and broadcasts live sync |
| `/api/guardian-voice` | `POST` | Generates reassuring Marathi/Hindi/English deterrent call script/audio |
| `ws://localhost:4000` | `WS` | Broadcasts `telemetry:tick` (1Hz), `report:created`, `sos:alert`, `patrol:dispatched`, `hotspot:resolved` |

---

## 6. UI/UX & Liquid Glass Design Specification

* **Base Palette:** Porcelain canvas (`#f8fafc`), pure white map cards (`#ffffff`), slate ink (`#0f172a` / `#475569`). Strictly **no purple/pink neon gradients** and **no pill-shaped buttons** (`border-radius: 12px` for buttons, `18px` for panels).
* **Liquid Glass Surfaces:** Translucent porcelain fill (`rgba(255, 255, 255, 0.74)`), `backdrop-filter: blur(24px) saturate(185%)`, crisp `1px solid rgba(255, 255, 255, 0.92)` specular border, inner top highlight (`inset 0 1px 1px rgba(255, 255, 255, 0.95)`), and soft ambient shadow.
* **Typography:** `Plus Jakarta Sans` (headings/UI) + `JetBrains Mono` with `tabular-nums` (coordinates, ETAs, lux values, 1s clock, SLA IDs).
* **Viewport Discipline:** Map commands 100% of the viewport; floating HUD panels maintain `16px` outer margins and stay under `380px` wide so Pune routes remain unobstructed.

---

## 7. Impact Metrics & Sustainability Model

* **Measured Impact:** Verified Reports Resolved (%), Median Time-to-Action (hours), Repeat Hazard Locations Addressed (90-day delta), and User-Reported Confidence Index.
* **Sustainability:** 100% Free forever for individual commuters; Institutional SaaS licensing for Pune IT Parks (Hinjawadi, Kharadi, Magarpatta), Universities (SPPU, COEP, Symbiosis, MIT-WPU), and Civic/Transit Operators (PMC, PCMC, Pune Metro).