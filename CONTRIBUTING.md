# Contributing to SafeRoute Pune

Thank you for your interest in contributing to **SafeRoute Pune** — an open, verifiable urban pedestrian safety intelligence platform.

## Development Workflow

SafeRoute Pune is structured as an npm workspaces monorepo:

```
saferoute-pune/
├── apps/
│   ├── api-server/         # Node.js + Express + WebSocket backend (:4000)
│   ├── commuter-web/       # React 19 + MapLibre GL JS Commuter Web App (:3000)
│   └── authority-web/      # React 19 + MapLibre GL JS Authority Command Center (:3001)
├── packages/
│   └── data/               # Shared spatial schemas, PMC geo datasets, and types
├── scripts/                # Verification, dataset generation, and telemetry tests
└── docs/assets/            # Production architecture screenshots and visuals
```

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ LTS recommended)
- **npm**: v9.0.0 or higher
- **Python**: 3.10+ (for dataset processing scripts and Playwright verification)

### Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dhruvtalnewar01/Safe-Route-Tech.git
   cd Safe-Route-Tech
   ```

2. **Install all dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment:**
   ```bash
   cp .env.example .env
   # Optionally provide OPENAI_API_KEY for multimodal photometrics & AI safety companion
   ```

4. **Run the entire stack in parallel:**
   ```bash
   npm run dev
   ```
   This boots:
   - API Server on `http://localhost:4000`
   - Commuter Web on `http://localhost:3000`
   - Authority Command on `http://localhost:3001`

5. **Build & Verify:**
   ```bash
   npm run build
   ```

## Commit Guidelines
We adhere to Conventional Commits:
- `feat(scope): new capability`
- `fix(scope): bug or UI resolution`
- `docs(scope): documentation updates`
- `perf(scope): latency or memory optimization`
- `test(scope): test cases and verification suites`
