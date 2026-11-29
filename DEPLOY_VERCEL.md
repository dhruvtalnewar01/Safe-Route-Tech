# SafeRoute Pune — 1-Click Vercel Deployment Guide

SafeRoute Pune is architected as a **unified full-stack application**. When you import this repository into Vercel, it deploys **everything in one go** under a single project and domain.

---

## What Deploys in One Go:

* **Commuter Web App (`/`)**: Full pedestrian safety HUD, turn-by-turn routing, 30-min footsteps telemetry ($k \ge 3$), Open Visual Street Audit, 3-tap collective quorum, and Phantom Shield stealth decoy suite.
* **Authority Operations Rail (`/authority`)**: Municipal Command Center, 1Hz live Damini squad patrol tracking, crimson auto-escalated incident cards, and photo audit inspection lightbox. Accessible seamlessly via the "Authority Rail" button or by navigating directly to `/authority`.
* **Serverless REST API (`/api/*` and `/health`)**: Mounted via `@vercel/node` serverless functions directly on the same domain with zero CORS or mixed-content issues.

---

## 1-Click Deployment Instructions

1. Go to your **[Vercel Dashboard](https://vercel.com/dashboard)**.
2. Click **"Add New..."** → **"Project"**.
3. Select your repository: **`dhruvtalnewar01/Safe-Route-Tech`**.
4. **Vercel will now detect a single project:**
   * **Project Name**: `Safe-Route-Tech`
   * **Framework Preset**: `Vite`
   * **Root Directory**: `./` (Default)
   * **Build Command**: `vite build` (Default)
   * **Output Directory**: `dist` (Default)
5. *(Optional)* Add Environment Variable:
   * `OPENAI_API_KEY`: Your key (`sk-...`) for multimodal street photo photometry and AI conversational safety companion.
6. Click **"Deploy"**!

Your entire system will be live on `https://safe-route-tech.vercel.app` in under 60 seconds.

---

## Local Development (Runs Everything Concurrently)

```bash
# Install dependencies
npm install

# Start both API (:4000) and Web (:3000) in parallel
npm run dev
```

- **Commuter Web:** `http://localhost:3000/`
- **Authority Command:** `http://localhost:3000/authority`
- **API Server:** `http://localhost:4000/`
