# SafeRoute Pune — Vercel Production Deployment Guide

This guide details everything required to deploy **SafeRoute Pune** to [Vercel](https://vercel.com) with zero friction.

---

## Architecture on Vercel

SafeRoute Pune is an npm workspaces monorepo. We provide **two deployment models**:

```mermaid
flowchart TD
    subgraph OptionA ["Option A: All-in-One Deployment (Recommended)"]
        VercelProject["Single Vercel Project"]
        VercelProject -->|/| CommuterUI["Commuter Web App (React 19 + MapLibre)"]
        VercelProject -->|/authority| AuthorityUI["Authority Operations Center"]
        VercelProject -->|/api/*| ServerlessAPI["Serverless Express API (@vercel/node)"]
    end
```

---

## Option A: All-in-One Monorepo Deployment (1-Click)

This deploys **Commuter Web**, **Authority Command**, and the **REST API** under a single Vercel domain (e.g. `https://saferoute-pune.vercel.app`).

### Step 1: Connect Your GitHub Repository
1. Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **"Add New..."** → **"Project"**.
3. Import your GitHub repository: `dhruvtalnewar01/Safe-Route-Tech`.

### Step 2: Configure Project Settings
In the Vercel project configuration window:
- **Framework Preset**: `Other` (or auto-detected Vite)
- **Root Directory**: `./` (leave blank/root)
- **Build & Output Settings**:
  - **Build Command**: `npm run build:vercel` (Overridden automatically by `vercel.json`)
  - **Output Directory**: `apps/commuter-web/dist` (Overridden automatically by `vercel.json`)
  - **Install Command**: `npm install`

### Step 3: Add Environment Variables (Optional)
Expand **Environment Variables** and add:
| Variable Name | Required | Default / Description |
| :--- | :---: | :--- |
| `OPENAI_API_KEY` | Optional | `sk-...` (enables multimodal street photo photometry & conversational companion) |
| `NODE_ENV` | Optional | `production` |
| `ALLOWED_ORIGINS` | Optional | `*` (or your custom domain) |

### Step 4: Click "Deploy"
Vercel will:
1. Compile the shared geospatial library (`@saferoute/data`).
2. Build the Authority Command Center with relative asset paths.
3. Build the Commuter Web Application.
4. Bundle the Authority dashboard into `/authority`.
5. Mount the Serverless Express API at `/api/*`.

### What You Get Live:
- **Commuter Portal**: `https://<your-project>.vercel.app/`
- **Authority Command Center**: `https://<your-project>.vercel.app/authority`
- **Health Check & API**: `https://<your-project>.vercel.app/health` and `/api/routes`, `/api/reports`, etc.

---

## Option B: Deploying via Vercel CLI

If you have the Vercel CLI installed on your machine:

```bash
# 1. Install Vercel CLI globally
npm install -g vercel

# 2. Login to your Vercel account
vercel login

# 3. Deploy to production from repository root
vercel --prod
```

The pre-configured [`vercel.json`](./vercel.json) at the root automatically provisions the rewrites, builds, and output directories.

---

## Option C: Multi-Project Deployment (Dedicated Subdomains)

If you prefer having separate custom domains for Commuter and Authority (e.g. `app.saferoute.in` and `command.saferoute.in`):

### Project 1: Commuter Web
1. Import repository in Vercel.
2. Set **Root Directory**: `apps/commuter-web`.
3. Set **Framework Preset**: `Vite`.
4. Environment Variables:
   - `VITE_API_URL`: URL of your deployed API.
   - `VITE_AUTHORITY_URL`: URL of your Authority Command app.

### Project 2: Authority Command
1. Import repository again in Vercel as a new project.
2. Set **Root Directory**: `apps/authority-web`.
3. Set **Framework Preset**: `Vite`.
4. Environment Variables:
   - `VITE_API_URL`: URL of your deployed API.

---

## Realtime WebSocket Note

Vercel Serverless Functions execute ephemerally and do not sustain long-running TCP WebSockets. 

To ensure complete production reliability:
- Both web applications include an **automatic HTTP polling fallback** (refreshing incident reports and collective clusters every 20–30s) if a persistent WebSocket is unavailable.
- For 1Hz real-time patrol telemetry over WebSockets, the Node.js API server (`apps/api-server`) can alternatively be deployed to persistent container hosts (such as Railway, Render, Fly.io, or AWS ECS) by pointing `VITE_WS_URL` and `VITE_API_URL` to that container host.
