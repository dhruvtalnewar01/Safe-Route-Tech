# Security & Privacy Policy — SafeRoute Pune

SafeRoute Pune is an urban pedestrian safety intelligence platform designed with privacy-first engineering and ethical data stewardship.

## Privacy & Anti-Stalker Principles

### 1. Zero Location Footprint
SafeRoute Pune enforces a strict non-logging policy for individual commuter trajectories:
- Pedestrian routes calculated via OSRM are never persisted to disk or linked to identifiable commuters.
- GPS coordinates provided for navigation are retained only in volatile client-side browser memory (`localStorage` cache expires within 14 days and can be flushed instantly via the Privacy Vault).

### 2. $k \ge 3$ Anonymity Floor for Footsteps Telemetry
To prevent pattern-of-life stalking or individual commuter identification:
- Passage counters along any 250m pedestrian road corridor aggregate timestamps into coarse 30-minute buckets.
- If a corridor has fewer than 3 commuter passages ($k < 3$) within the active 30-minute window, the corridor state is rendered only as `"Quiet corridor · Low pedestrian volume"`. Exact counts are never surfaced below the $k = 3$ floor.

### 3. EXIF Stripping & Client-Side Canvas Photometry
- Street photo contributions taken via commuter devices have all EXIF metadata (GPS tags, device IDs, camera serials, timestamps) stripped client-side on an HTML5 `<canvas>` before transmission.
- Images are downsampled to max 800px width with automatic face and license-plate pixelation considerations.

### 4. Ephemeral Community Incident Reports
- Community hazard reports automatically expire within 7 to 14 days, purging temporary civic condition notes once resolved.
- Automated name and phone scrubbers filter freeform text submissions prior to municipal dashboard broadcasting.

---

## Reporting a Vulnerability

If you discover a potential security or privacy flaw within SafeRoute Pune:
1. Do not file public GitHub issues for sensitive vulnerabilities.
2. Email the core architecture team directly at: `dhruvtalnewarofficial@gmail.com`
3. Include detailed steps to reproduce, affected endpoints, and potential threat model impact.
4. The team will acknowledge reports within 24 hours and issue patches via private advisory branches.
