# Product Requirements Document (PRD): SafeRoute Pune — Urban Safety Intelligence OS

| Field | Specification |
| :--- | :--- |
| **Product Name** | SafeRoute OS (Pune Metropolitan Region Launch) |
| **Version** | 2.0 (Upgraded Dual-Localhost MVP — Liquid Glass UI/UX, Exact Google Maps Redirect & Red-Corridor Network) |
| **Deployment Topology** | Monorepo: Commuter Web (`localhost:3000`) + Authority Command (`localhost:3001`) + Shared Realtime Core (`localhost:4000`) |
| **Target City** | Pune & Pimpri-Chinchwad Metropolitan Region, Maharashtra, India |
| **Core Stack** | React 19 + TypeScript + Tailwind CSS v4 + DaisyUI v5 + MapLibre GL JS + Node.js/Express + WebSocket (`ws`) + SQLite + OpenAI API |
| **Design Language** | High-Refraction Porcelain Liquid Glass (Synthesized from `ui-ux-pro-max-skill`, `taste-skill`, `daisyui`, and `unslop`) |

---

## 1. Problem Statement & Core Product Mandate

Women and gender-diverse commuters make daily travel decisions without reliable, street-level visibility into lighting conditions, active public areas, accessible transport, or recurring local hazards. Existing safety tools fail because they activate too late (relying on overt panic buttons), use static unverified maps, and lack an institutional loop that resolves underlying street infrastructure failures.

**SafeRoute** solves this with a privacy-conscious, 100% software-based, closed-loop platform spanning two synchronized local web applications:

1. **SafeRoute Commuter (`http://localhost:3000`):** Delivers open destination search across Pune, explainable lighting- and activity-weighted route advisories, 1-click waypoint-locked Google Maps navigation for the exact recommended corridor, structured multilingual condition reporting with expiry dates, and zero-glare stealth protection (**Phantom Shield**).
2. **SafeRoute Command (`http://localhost:3001`):** Equips civic bodies (PMC, PCMC), law enforcement (Pune Police Damini Squads), campuses, and IT park employers with a 1-second updating Pune operational map featuring full graduated dark-red hazardous road corridors, dense red hotspot heatmaps, live patrol dispatch, and closed-loop SLA resolution.

**Non-Negotiable Safety & Ethics Principles:**
* **Never Claim Guaranteed Safety:** Never label any route "100% Safe" or "Guaranteed Safe." Display verifiable environmental evidence (normalized lighting percentage, open shops, verified help points, active hazard count).
* **Mandatory Report Expiry & Moderation:** Every incident or infrastructure report carries an automated Time-to-Live (TTL) expiry date and OpenAI PII/defamation scrubbing.
* **Privacy & Anti-Weaponization:** Zero personal reporter data appears on institutional dashboards. Institutional layers enforce $k$-anonymity ($k \ge 15$) and Differential Privacy principles; client-side evidence uses user-controlled retention timers.

---

## 2. System & Monorepo Architecture

```text
saferoute-pune/
├── package.json                      # Root workspaces + concurrently dev runner
├── .env                              # OPENAI_API_KEY, OPENAI_MODEL
├── packages/
│   └── data/
│       ├── pune-places.json          # 60+ authentic Pune landmarks, colleges, IT parks, Metro stops
│       ├── pune-lighting-cells.json  # VIIRS luminance + passive ALS lux + open-shop density grid
│       ├── pune-hotspots.json        # 28+ seeded infrastructure & time-decaying hazard nodes
│       ├── pune-risk-corridors.json  # 15+ street-snapped Pune hazardous road corridors (GeoJSON)
│       ├── pune-help-points.json     # Overpass-fetched pharmacies, hospitals, police chowkies
│       └── pune-fallback-routes.json # Pre-baked GeoJSON route backups if OSRM throttles
└── apps/
    ├── api-server/                   # http://localhost:4000 (REST + ws://localhost:4000 + SQLite)
    ├── commuter-web/                 # http://localhost:3000 (Women & Commuter App)
    └── authority-web/                # http://localhost:3001 (Civic, Campus & Police Command)
```

---

## 3. Critical Architectural & UX Guardrails (Mandatory Baseline Fixes)

### 3.1 MapLibre Stacking-Context Isolation (Zero Marker Bleed)
* Wrap the `<Map />` component in `<div className="fixed inset-0 z-0 isolate">` across both `:3000` and `:3001`. This traps all MapLibre HTML markers (`div.maplibregl-marker`) inside the map stacking context so pulsing hotspots can never bleed over sidebar KPIs or triage cards.
* Mount floating Liquid Glass HUD shells in a sibling container at `z-30`, interactive drawers/modals at `z-50`, and the Phantom Shield blackout overlay at `z-[9999]`.

### 3.2 Lighting Score Normalization & LLM Alignment
* Normalize `lightingPct` strictly as an integer in $[0, 100]$ across the entire backend and UI (e.g., `88%` to `96%` for well-lit main arterials, `55%` to `74%` for mixed routes, `22%` to `48%` for dark stretches). Eliminate any `0–10` vs. `0–100%` mismatch.
* Pass explicit percentage strings (`lightingPct: "92%"`) to OpenAI and enforce a strict output cap of **1–2 scannable sentences (max 32 words)** so the narrative always matches the exact numbers on the corridor cards.

### 3.3 Viewport Fit & Zero Clipping
* Constrain both floating HUD shells to `max-h-[calc(100vh-32px)] overflow-y-auto` with generous bottom clearance (`pb-8`) and sleek translucent scrollbars so no route card, hazard badge, or triage action ever clips at the viewport edge.

---

## 4. Global Liquid Glass Design System, Typography & Spacing Spec

Synthesized strictly from `ui-ux-pro-max-skill`, `taste-skill`, `daisyui` v5, and `unslop`:

### 4.1 High-Refraction Liquid Glass Material System
Panels must stay translucent (`0.52–0.72` opacity) over the white vector map so roads and green/red corridors visibly refract through the glass while preserving WCAG AAA text contrast:

```css
/* Primary Floating HUD Shell */
.liquid-glass-shell {
  background: linear-gradient(
    155deg,
    rgba(255, 255, 255, 0.72) 0%,
    rgba(248, 250, 252, 0.54) 55%,
    rgba(241, 245, 249, 0.62) 100%
  );
  backdrop-filter: blur(28px) saturate(210%);
  -webkit-backdrop-filter: blur(28px) saturate(210%);
  border: 1.5px solid rgba(255, 255, 255, 0.92);
  border-radius: 24px;
  box-shadow:
    inset 0 2px 2px rgba(255, 255, 255, 1),
    inset 0 -2px 8px rgba(15, 23, 42, 0.05),
    0 24px 56px -12px rgba(15, 23, 42, 0.18),
    0 0 0 1px rgba(15, 23, 42, 0.08);
}

/* Nested Inner Glass Cards */
.liquid-glass-card {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.82) 0%,
    rgba(255, 255, 255, 0.62) 100%
  );
  backdrop-filter: blur(18px) saturate(185%);
  -webkit-backdrop-filter: blur(18px) saturate(185%);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 18px;
  padding: 18px 20px;
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 1),
    0 8px 24px -8px rgba(15, 23, 42, 0.10),
    0 0 0 1px rgba(15, 23, 42, 0.06);
}

/* Tactile Architectural Glass Buttons (No Skinny Pills) */
.liquid-glass-btn {
  min-height: 48px;
  padding: 12px 18px;
  border-radius: 14px;
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.92) 0%,
    rgba(241, 245, 249, 0.72) 100%
  );
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.96);
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 1),
    0 6px 16px -4px rgba(15, 23, 42, 0.12),
    0 0 0 1px rgba(15, 23, 42, 0.08);
  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 150ms ease;
}
```

### 4.2 Enlarged Typography, Contrast & Spatial Rhythm
* **Font Pairing:** `Plus Jakarta Sans` (`500, 600, 700, 800`) for UI + `JetBrains Mono` (`500, 600, 700`, `tabular-nums`) for coordinates, ETAs, percentages, clocks, and KPI metrics.
* **Sidebar Dimensions:** `430px–450px` width (`max-w-[calc(100vw-32px)]`), `24px` outer padding (`p-6`).
* **Strict Section & Element Gaps (Zero Joined Sections or Cluttered Text):**
  * **Between Major Sections:** `24px` (`space-y-6`) separated by clean hairline glass dividers (`border-slate-900/8`).
  * **Between Cards & Interactive Controls:** `14px–16px` (`gap-3.5` / `gap-4`).
  * **Inside Every Card:** `18px–20px` padding (`p-5`) with `10px–12px` vertical spacing between title, metrics, body text, and action buttons.
* **Bold Typography Scale:**
  * **App Title:** `21px`, `font-extrabold (800)`, `#0f172a`.
  * **Section Headers:** `12px`, `font-bold (700)`, uppercase, `tracking-[0.08em]`, `#334155`.
  * **Card Titles & Route Names:** `16.5px`, `font-bold (700)`, `#0f172a`, `leading-snug`.
  * **KPI Hero Numbers:** `32px`, `font-extrabold (800)`, `JetBrains Mono`.
  * **Primary Inputs & CTAs:** `15px–16px`, `font-bold`, height `50px–54px`.
  * **Body & Advisory Copy:** `14px`, `font-medium (500)`, `#1e293b`, `leading-relaxed`.
* **Strict Anti-Slop Bans:** Zero neon purple/pink gradients, zero washed-out pale text on alerts (use `#991b1b` / `#7f1d1d` deep crimson), zero skinny pill buttons, zero emojis in UI chrome (use crisp `1.75px` `lucide-react` icons only).

---

## 5. Functional Requirements — App 1: Commuter Web (`localhost:3000`)

### 5.1 Open Search-First Architecture & Quick Pune Places
* **Map Engine:** Full-viewport porcelain-white MapLibre map (`https://tiles.openfreemap.org/styles/positron`) with optional 3D Buildings toggle (`https://tiles.openfreemap.org/styles/liberty`), centered on Pune (`[73.8567, 18.5204]`, zoom `12.6`).
* **Section 1 — Quick Pune Places (Pre-Input Chips Above Search):**
  * Cleanly spaced grid/row of 6–8 large Liquid Glass place chips (`FC Road`, `Kothrud`, `Hinjawadi Ph 2`, `SPPU Gate`, `Viman Nagar`, `Koregaon Park`, `Baner`, `Swargate`), each `min-h-[38px]`, `13px` bold text, `11px` radius.
  * Clicking a chip populates the active empty search input cleanly without hardcoding locked demo routes.
* **Section 2 — Open Destination Search Bars (Empty by Default):**
  * **Origin Input:** Starts completely empty (`placeholder="Enter starting point in Pune..."`) with a 1-click GPS pin button inside the right edge.
  * **Destination Input:** Starts **completely empty** (`placeholder="Search any destination in Pune..."`) with zero pre-filled text on initial load.
  * **Live Autocomplete Dropdown:** Frosted Liquid Glass menu with `48px` tall rows filtering 60+ local Pune POIs instantly, backed by live Pune-bounded Nominatim geocoding.
* **Section 3 — Travel Context & Preferences:**
  * Enlarged segmented glass toggle (`Day / Evening` vs. `Late Night 23:30`) that dynamically shifts lighting and open-shop weights.
  * 2x2 grid of `46px` tall bold Liquid Glass preference toggles (`Well-Lit Streets`, `Active Shops`, `Transit Hubs`, `Footpath Quality`) that actively re-weight candidate routes on click.

### 5.2 Multi-Route Corridor Grading & Exact Google Maps Redirect
Every candidate route returned by OSRM (2 to 3 street-following alternatives) is scored segment-by-segment using the composite edge-cost function:

$$C(e, t) = w_d \cdot D(e) + w_l \cdot \big(1 - L(e, t)\big) + w_a \cdot \big(1 - A(e, t)\big) + w_h \cdot H(e, t) + w_p \cdot \big(1 - P(e)\big)$$

Where $D(e)$ is normalized travel time, $L(e,t)$ is fused lighting luminance, $A(e,t)$ is active open commercial/transit density, $H(e,t)$ is time-decayed verified hazard severity, and $P(e)$ is footpath/accessibility continuity.

* **Graduated Semantic Corridor Shading:**
  * **Highest-Visibility Corridor:** Deep Forest Green (`#065f46`) core + Emerald casing (`#10b981`) — *"Recommended: High-Visibility Corridor"*.
  * **Moderate Corridor:** Burnished Amber (`#d97706`) — *"Moderate Visibility — Partial Lighting"*.
  * **High-Caution / Low-Lighting Corridor:** Dark Crimson (`#7f1d1d`) core + Red warning casing (`#dc2626`) — *"Caution: Low-Lighting & Active Hazard Flags"*.
* **Evaluated Corridor Cards (Spacious & Dual-Encoded):**
  * Clearly separated blocks inside each Liquid Glass card: (a) Bold Route Title + monospace ETA/Distance pill, (b) 3 high-contrast metric badges (`92% Lit`, `14 Shops`, `4 Help Pts`), (c) Active Hazard Flag warning bar (if present), and (d) Full-width CTA button: **`Open Exact Route in Google Maps`**.
* **Waypoint-Locked Google Maps Redirect (Exact Safe Corridor):**
  * Sampling only `origin` and `destination` allows Google Maps to discard SafeRoute's lighting-optimized path and reroute down a darker shortcut.
  * SafeRoute samples **5 evenly spaced intermediate `[lng, lat]` waypoints** from the selected route's OSRM GeoJSON `LineString` (excluding the first 10% and final 10% of coordinates) and constructs:
    ```ts
    const waypoints = sampledPoints
      .map(([lng, lat]) => `${lat.toFixed(6)},${lng.toFixed(6)}`)
      .join('|');
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${dest.lat},${dest.lng}&waypoints=${encodeURIComponent(waypoints)}&travelmode=${travelMode}`;
    ```
  * Opens in a new tab (`window.open(url, '_blank', 'noopener,noreferrer')`), locking turn-by-turn Google Maps navigation onto SafeRoute's exact green corridor.

### 5.3 Community Condition & Incident Reporter
* Enlarged Liquid Glass button (`Report Condition`) opens a spacious `z-50` slide-over drawer.
* Supports structured hazard buttons (*Broken Streetlight*, *Dark Bus Stop*, *Broken Footpath*, *Harassment / Loitering*, *Blind Underpass*), click-to-pin map selection, and voice/text input in **Marathi, Hindi, or English**.
* `POST /api/reports` runs OpenAI structured extraction, redacts all PII, assigns an automatic TTL expiry (`24h` to `30d`), persists to SQLite, broadcasts via WebSocket, and immediately re-scores routes on `:3000` while alerting `:3001`.

### 5.4 Phantom Shield — Stealth Black-Screen & Decoy Suite (Hero USP)
* Activated via enlarged header button (`Stealth`) or `Shift + B`, mounting at `z-[9999]`.
* **Dual Camouflage:** Full-viewport pure OLED Black (`#000000`) screen mimicking a powered-off display, plus a 1-tap toggle to a working **Decoy Calculator**.
* **Hidden Corner Double-Tap Zones (450ms cadence detection):**
  * **Bottom-Left Corner Double-Tap:** Silently generates an encrypted, auto-expiring Trusted-Contact live tracking link (`POST /api/checkin`), flashes a subtle 3px emerald corner pixel, and logs a hash-stamped local entry.
  * **Bottom-Right Corner Double-Tap:** Silently dispatches a **Priority ERSS 112 / Damini Distress Packet** (`POST /api/sos`) directly to `localhost:4000` -> `localhost:3001`, locks an entry in the local **Zero-Knowledge Evidence Vault**, and offers a 1-tap **AI Guardian Call** (realistic incoming call screen playing calm Marathi/Hindi/English reassuring voice audio).
* **Controls:** Press `H` for an optional dashed Judge Hint Overlay (off by default); press `Esc` or triple-tap top-center to exit. The **Vault** drawer provides SHA-256 verification and `24h`, `7d`, and `Instant Wipe` retention controls.

---

## 6. Functional Requirements — App 2: Authority Command OS (`localhost:3001`)

### 6.1 Multi-Layer Red-Corridor & Dense Hotspot Operational Map (1Hz Live Sync)
Replace isolated single dots with a high-impact, multi-layer Pune risk intelligence canvas updating every 1 second via WebSocket (`telemetry:tick`):

* **Layer 1 — Full Graduated Red-to-Dark-Crimson Hazardous Road Corridors (`15+` Real Pune Stretches):**
  * Served by `GET /api/authority/risk-corridors` as street-snapped GeoJSON `LineString` features across Pune (e.g., Hinjawadi Ph 2–3 Outer Connector, Sus–Pashan Bypass, Sangamwadi–Yerawada Underpass, Kharadi–Wagholi Stretch, Paud Road Dark Sector, Katraj–Kondhwa Bypass, Shivajinagar–Aundh Canal Road, Baner Hill Edge, Viman Nagar Back-Lane, Swargate–Bibwewadi Unlit Stretch, Hadapsar Industrial Corridor, Kothrud–Warje Link).
  * Rendered with **two stacked MapLibre line layers** driven dynamically by `riskScore` ($50$ to $100$):
    * **Outer Red Hazard Halo (`risk-corridors-glow`):** `line-blur: 10`, `line-opacity: 0.42`, width interpolated from `14px` (score `55`) to `28px` (score `98`).
    * **Graduated Dark-Red Core Corridor (`risk-corridors-core`):**
      * Moderate Risk (`55–69`): `#ef4444` (Alert Red, `5px` width)
      * High Risk (`70–81`): `#dc2626` (Deep Red, `8px` width)
      * Severe Risk (`82–91`): `#991b1b` (Dark Crimson, `11px` width)
      * Critical Blackout / Active Distress (`92–100`): `#450a0a` (Darkest Blood-Crimson, `14px` width)
* **Layer 2 — Dense Red Hotspot Heatmap & Concentric Risk Zones (`28+` Active Nodes):**
  * Dedicated MapLibre `heatmap` layer transitioning from `rgba(239,68,68,0)` through `#f87171` and `#dc2626` to `#7f1d1d` and `#450a0a`, paired with concentric translucent crimson radius circles scaled by severity and corroborated report count.
* **Layer 3 — Verified Help Points & Live Damini Patrol Units:**
  * Displays 24x7 medical stores, police chowkies, Pune Metro stations, and smoothly moving simulated **Damini Squad** patrol units updating at `1Hz` along arterial corridors.
* **Interactive Resolution:** Clicking any red corridor or hotspot opens the **OpenAI Civic Dispatch & Action Card**; resolving a hazard smoothly clears the dark-red corridor back to resolved emerald across BOTH `:3001` and `:3000` in real time.

### 6.2 Spacious High-Contrast Liquid Glass Operations Rail
* **Shell Spec:** Right-aligned floating Liquid Glass panel (`w-[440px]`, `z-30`, `p-6`, `space-y-6`, `max-h-[calc(100vh-32px)] overflow-y-auto pb-8`).
* **Header & Telemetry Strip:** Bold `21px` title, crisp `13px` monospace `IST` 1-second clock, emerald `WS LIVE · 1Hz` heartbeat badge, and `$k \ge 15$` privacy compliance badge.
* **Map Layers Liquid Glass Strip:** Clean enlarged toggle chips for `Red Corridors`, `Hotspot Heatmap`, `Damini Patrols`, and `Help Points`.
* **2x2 Enlarged KPI Grid (`gap-4`):**
  * `Active Hotspots` (Deep Crimson `#991b1b`, `32px` extra-bold)
  * `Verified Resolved` (Deep Emerald `#065f46`, `32px` extra-bold)
  * `Median Response` (Deep Cobalt `#1d4ed8`, `32px` extra-bold)
  * `Confidence Index` (Slate Ink `#0f172a`, `32px` extra-bold)
* **High-Contrast Triage Stream (`space-y-4`):**
  * Filter tabs (`All`, `Distress`, `Commuter`, `OSINT`) with bold active glass state.
  * Every triage card (`p-5`, `rounded-[18px]`) uses crisp dark crimson `#991b1b` / `#7f1d1d` titles (zero pale pink text), `14px` `#1e293b` body text, left crimson accent border (`border-l-4 border-l-red-700`) for active distress, and three clearly spaced inline action buttons (**`Dispatch Patrol`**, **`PMC Ticket`**, **`Resolve`**).

---

## 7. Backend API & WebSocket Specification (`localhost:4000`)

| Endpoint / Channel | Method | Function |
| :--- | :--- | :--- |
| `/health` | `GET` | Server readiness, SQLite status, active WebSocket client count |
| `/api/places?q=` | `GET` | Instant search over `pune-places.json` + cached Pune-bounded Nominatim fallback |
| `/api/routes` | `POST` | Proxies OSRM multi-route alternatives, computes normalized `0–100%` lighting & risk scores, returns colored GeoJSON + concise OpenAI advisory |
| `/api/authority/risk-corridors` | `GET` | Returns GeoJSON `FeatureCollection` of 15+ street-snapped Pune hazardous corridors with severity, `riskScore` (`50–100`), root cause, and status |
| `/api/reports` | `GET / POST` | Lists active non-expired hotspots; ingests reports with OpenAI PII redaction & TTL expiry |
| `/api/checkin` | `POST` | Logs discreet Phantom Shield Trusted-Contact check-in & returns ephemeral tracking URL |
| `/api/sos` | `POST` | Logs Priority ERSS 112 distress event & broadcasts `sos:alert` to `localhost:3001` |
| `/api/authority/brief` | `POST` | Generates concise OpenAI patrol/infrastructure dispatch brief for a selected hotspot or red corridor |
| `/api/authority/hotspots/:id/action` | `PATCH` | Executes `dispatch_patrol`, `issue_pmc_ticket`, or `resolve` and broadcasts live cross-localhost sync |
| `/api/guardian-voice` | `POST` | Generates reassuring Marathi/Hindi/English deterrent call script/audio |
| `ws://localhost:4000` | `WS` | Broadcasts `telemetry:tick` (1Hz), `report:created`, `sos:alert`, `patrol:dispatched`, `corridor:updated`, `hotspot:resolved` |

---

## 8. Impact Measurement, Sustainability & Acceptance Criteria

### 8.1 Measured Impact Metrics
* **Verified Reports Resolved (%):** Percentage of flagged lighting, footpath, and safety hazards resolved via civic ticket closure or commuter corroboration.
* **Median Time-to-Action (hours):** Time from verified threshold breach to Damini patrol dispatch or PMC work-order resolution.
* **Repeat Hazard Locations Addressed:** Reduction in recurring risk-corridor flags over rolling 90-day windows.
* **User-Reported Confidence Index:** Longitudinal opt-in post-trip commuter confidence rating (without claiming guaranteed safety).

### 8.2 Sustainability Model
* **Free Forever for Individuals:** Zero paywalls on route advisories, Google Maps export, reporting, or Phantom Shield.
* **Institutional SaaS:** Annual B2B/B2G licensing for Pune IT Parks (Hinjawadi, Kharadi, Magarpatta), Universities (SPPU, COEP, Symbiosis, MIT-WPU), and Civic/Transit Bodies (PMC, PCMC, Pune Metro).

### 8.3 Automated Ship Verification Gate
1. Zero TypeScript errors (`tsc --noEmit`) across all workspaces; `:4000/health`, `:3000`, and `:3001` return HTTP `200`.
2. Zero MapLibre markers bleed over either floating Liquid Glass sidebar at `1440x900` and `1280x720`.
3. `localhost:3000` opens with empty Origin/Destination search bars beneath Quick Pune Places chips, renders normalized `0–100%` lighting metrics matching the OpenAI advisory, and opens Google Maps with 5 intermediate `waypoints` locking the exact recommended route.
4. `localhost:3001` renders 15+ graduated red-to-dark-crimson Pune corridors + dense red hotspot heatmap, and resolving a hazard heals the affected route live on `localhost:3000` within 1 second.