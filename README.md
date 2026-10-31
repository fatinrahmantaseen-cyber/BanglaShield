# BanglaShield (বাংলাশিল্ড)

[![FastAPI Tests](https://img.shields.io/badge/Backend%20Tests-39%20Passed-emerald.svg)](#running-automated-tests)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2016-blue.svg)](frontend/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%200.158-cyan.svg)](backend/)
[![Python](https://img.shields.io/badge/Python-3.14-blue.svg)](backend/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](frontend/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8.svg)](frontend/)

> **Heuristic Cyber Defense Platform Focused on Protecting Users in Bangladesh**

BanglaShield is a cybersecurity portfolio project designed to identify deceptive URLs, fraudulent payment portals, and regional scam messages (SMS / WhatsApp). It features a modern dark-navy cybersecurity dashboard and a decoupled FastAPI backend powered by deterministic, explainable heuristic analysis engines.

---

## Table of Contents

- [Motivation & Problem Statement](#motivation--problem-statement)
- [System Architecture](#system-architecture)
- [Key Features](#key-features)
- [Current Limitations & Responsible Use](#current-limitations--responsible-use)
- [Dashboard Preview](#dashboard-preview)
- [Heuristic Scoring System](#heuristic-scoring-system)
- [API Reference](#api-reference)
- [Project Directory Structure](#project-directory-structure)
- [Prerequisites (Windows)](#prerequisites-windows)
- [Local Setup & Running](#local-setup--running)
- [Running Automated Tests](#running-automated-tests)
- [Public Deployment Guide (Vercel & Render)](#public-deployment-guide-vercel--render)
- [Security & Privacy Guarantees](#security--privacy-guarantees)
- [Future Development Roadmap](#future-development-roadmap)

---

## Motivation & Problem Statement

Digital financial services (DFS) such as **bKash**, **Nagad**, and **Rocket**, along with major telecommunication providers (**Grameenphone**, **Robi**, **Banglalink**, **Teletalk**), have seen rapid adoption across Bangladesh. Consequently, malicious actors frequently deploy localized social-engineering lures—such as fake Eid bonuses, lottery winnings, coercive account suspension notices, and fraudulent cash-out verification pages—to compromise accounts.

BanglaShield was created to:
1. Provide an educational cybersecurity platform specifically tuned to recognize regional social-engineering patterns across **Bangla script**, **Banglish (Latin characters)**, and **English**.
2. Deliver **explainable security indicators** so users understand *why* a link or message is suspicious, rather than presenting a black-box verdict.
3. Serve as a clean, production-grade portfolio architecture demonstrating modern full-stack cybersecurity engineering.

---

## System Architecture

BanglaShield is built using a **decoupled client-server architecture**:

```
+-------------------------------------------------------------+
|                      User's Browser                         |
|  Next.js 16 (App Router) + React 19 + TypeScript + Tailwind |
+-------------------------------------------------------------+
                              |
                     POST /api/v1/scan-url
                 POST /api/v1/analyze-message
                              |
                              v
+-------------------------------------------------------------+
|                    FastAPI Backend Server                   |
|                Uvicorn ASGI @ 127.0.0.1:8000                |
+-------------------------------------------------------------+
                              |
              +---------------+---------------+
              |                               |
              v                               v
    +-------------------+           +-------------------+
    | URL Heuristic     |           | Multi-Lingual     |
    | Analyzer          |           | Message Analyzer  |
    | - Max 2048 chars  |           | - Max 4096 chars  |
    | - Scheme check    |           | - Bangla script   |
    | - IP host check   |           | - Banglish transl.|
    | - Brand lures     |           | - English/Mixed   |
    | - TLD entropy     |           | - Credential req. |
    | - Port & userinfo |           | - Non-punitive    |
    +-------------------+           +-------------------+
              |                               |
              +---------------+---------------+
                              |
                              v
             [ ZERO EXTERNAL NETWORK REQUESTS ]
             (No DNS, No Sockets, No HTTP to Target)
```

- **Frontend:** Responsive cybersecurity dashboard styled with dark navy tones (`#070b14`), restrained cyan glows, accessible keyboard navigation, empty states, and error resilience.
- **Backend:** High-performance asynchronous FastAPI service using Pydantic v2 schemas for strict request/response validation and safe, privacy-preserving logging.

---

## Key Features

- **Local Sandbox URL Inspection:** Statically inspects submitted URLs without ever establishing an outbound network connection to the target domain.
- **Bangla, Banglish & English Message Analysis:** Identifies social-engineering patterns in native Bengali script, Banglish (Bengali transliterated with Latin characters), English, and mixed-language messages.
- **Correlated Combination Scoring:** Reduces false positives on legitimate notifications by evaluating combinations of indicators. Mentioning a bank, bKash, or an OTP does not flag a message as a scam unless combined with coercive urgency, credential demands, or advance-fee payment requests.
- **Safe Link Extraction:** Extracts web links found in messages without fetching them, allowing users to send the link to the URL Scanner with an explicit single click.
- **Regional Bangladesh Lure Detection:** Flags unofficial domains and messages imitating national financial services (bKash, Nagad, Rocket, Upay) and telecom carriers.
- **Deterministic Heuristic Risk Index:** Computes transparent numerical risk scores from `0` to `100` with detailed breakdowns for each rule impact.
- **Full In-Memory Session History:** Allows users to review and reload previous scans during the active browser session without database tracking.
- **Error Resilience:** Handles backend disconnection gracefully, offering one-click health retries and troubleshooting guidance.

---

## Current Limitations & Responsible Use

Transparency and academic integrity are fundamental to BanglaShield:

- **Heuristics, Not Proof:** Heuristic analysis evaluates lexical indicators. It **cannot prove** that a website or message is definitely safe or malicious. A legitimate site may use a generic TLD, and an attacker can obtain a valid TLS certificate.
- **No Machine Learning Claimed Yet:** The current engine uses deterministic, explainable heuristic scoring rules. It does **not** yet claim to use an active machine learning model or neural network.
- **No Live Threat Feeds:** BanglaShield does not currently connect to external commercial threat intelligence blocklists.
- **Responsible Use Notice:** BanglaShield is an academic portfolio project for educational and defensive research. Do not rely on it as a sole line of enterprise cybersecurity defense.

---

## Dashboard Preview

<!-- Screenshot placeholder: To add a live preview, capture your browser at http://localhost:3000 and save to docs/screenshots/dashboard.png -->
![BanglaShield Dashboard Preview](docs/screenshots/dashboard.png)

*If the image above does not render, start the frontend locally and visit `http://localhost:3000` to interact with the live dashboard.*

---

## Heuristic Scoring System

The backend scores URLs and messages on an additive **Heuristic Risk Index (0 - 100)**:

### 1. URL Scanning Rules
| Rule Identifier | Category | Condition Checked | Score Weight | Status |
| :--- | :--- | :--- | :--- | :--- |
| `proto-http-unencrypted` | Protocol | URL uses plaintext `http://` instead of `https://` | `+25` | Alert |
| `host-ip-address` | Domain | Host is a raw IPv4 or IPv6 address literal | `+45` | Alert |
| `auth-userinfo-delimiter`| Structure | `@` symbol present in authority (credential disguise) | `+35` | Alert |
| `regional-lure-mismatch` | Regional | Bangladesh brand keyword on an unofficial domain | `+40` | Alert |
| `domain-high-abuse-tld` | Domain | Domain uses a high-abuse TLD (`.xyz`, `.top`, etc.) | `+20` | Warning |
| `struct-subdomain-depth` | Structure | Excessive subdomain nesting (> 4 labels) | `+15` | Warning |
| `struct-non-standard-port`| Structure | Non-standard port specified (not 80 or 443) | `+15` | Warning |

### 2. Message Scam Analysis Rules
| Rule Identifier | Category | Condition Checked | Score Weight | Status |
| :--- | :--- | :--- | :--- | :--- |
| `prize-advance-fee-lure` | Prize | Lottery/prize claim combined with payment request | `+55` | Alert |
| `brand-impersonation-risk`| Brand | Brand mention combined with threat, urgency, or links | `+25` | Alert |
| `urgency-coercive-pressure`| Urgency | Imminent threat to block/suspend account | `+30` | Alert |
| `credential-harvesting-request`| Credentials | Demanding PIN, OTP, or secret password | `+40` | Alert |
| `link-suspicious-present`| Links | Embedded link with unencrypted HTTP or high-abuse TLD | `+25` | Alert |
| `link-standard-present` | Links | Standard web link embedded in message | `+10` | Warning |
| `standard-transaction-format`| General | Authentic bank receipt format (TrxID, Balance) | `0` | Passed |
| `security-advisory-compliant`| Credentials | Defensive warning ("Do not share OTP") | `0` | Passed |

---

## API Reference

### 1. Health Check
`GET /health`

**Response (`200 OK`):**
```json
{
  "status": "healthy",
  "service": "BanglaShield Cybersecurity API",
  "version": "0.2.0"
}
```

### 2. URL Heuristic Scan
`POST /api/v1/scan-url`

**Request Body:**
```json
{
  "url": "http://bkash-eid-bonus.xyz/claim"
}
```

**Response (`200 OK`):**
```json
{
  "url": "http://bkash-eid-bonus.xyz/claim",
  "hostname": "bkash-eid-bonus.xyz",
  "risk_level": "high",
  "risk_score": 85,
  "max_risk_score": 100,
  "score_meaning": "Heuristic Risk Index (0 - 100): 0 indicates no structural risk heuristics were triggered; 100 indicates maximum cumulative structural risk flags were observed. Derived deterministically.",
  "summary": "Multiple high-risk structural indicators were flagged. Strongly advise caution.",
  "indicators": [
    {
      "id": "proto-http-unencrypted",
      "category": "protocol",
      "title": "Unencrypted Protocol (HTTP)",
      "description": "Plaintext HTTP is used. Authentic banking, telecom, and payment portals mandate HTTPS to prevent credential eavesdropping in transit.",
      "status": "alert",
      "score_impact": 25
    },
    {
      "id": "regional-lure-mismatch",
      "category": "regional",
      "title": "Potential Bangladesh Brand Impersonation",
      "description": "Matches regional financial/telecom keyword(s) [bkash, eid-bonus] on an unofficial domain (bkash-eid-bonus.xyz). Scam campaigns frequently imitate bKash, Nagad, or telco recharge pages.",
      "status": "alert",
      "score_impact": 40
    },
    {
      "id": "domain-high-abuse-tld",
      "category": "domain",
      "title": "High-Abuse Top-Level Domain (.xyz)",
      "description": "Domain utilizes .xyz, a TLD statistically overrepresented in low-cost, disposable phishing and malware infrastructure.",
      "status": "warning",
      "score_impact": 20
    }
  ],
  "disclaimer": "BanglaShield uses deterministic heuristic analysis for educational and risk-flagging purposes. These rules assess structural indicators and cannot prove that a URL is definitively safe or malicious. This system does not claim to use machine learning.",
  "is_demo_heuristic": true,
  "timestamp": "2026-10-22T00:26:00Z"
}
```

### 3. Scam Message Analysis
`POST /api/v1/analyze-message`

**Request Body:**
```json
{
  "message": "Apnar bkash account 24 ghontar moddhe bondho hobe. Verify korte ei link e click korun: http://bkash-verify.xyz ebong otp din."
}
```

**Response (`200 OK`):**
```json
{
  "risk_level": "high",
  "risk_score": 80,
  "max_risk_score": 100,
  "score_meaning": "Message Heuristic Risk Index (0 - 100): 0 = strictly standard transactional or benign patterns; 50+ = compounding scam indicators (e.g. brand impersonation combined with urgency, credential requests, or fee demands).",
  "summary": "Multiple compounding social-engineering indicators detected. High likelihood of fraudulent lure.",
  "indicators": [
    {
      "id": "brand-impersonation-risk",
      "category": "brand_impersonation",
      "title": "Potential Financial Brand Impersonation (BKASH)",
      "description": "Message references recognizable financial/telecom service(s) [BKASH] in combination with high-pressure, payment, or credential request patterns.",
      "status": "alert",
      "score_impact": 25
    },
    {
      "id": "urgency-coercive-pressure",
      "category": "urgency_threat",
      "title": "Coercive Urgency & Account Threat",
      "description": "Threatens imminent account suspension, block, or closure to compel immediate user compliance with verification links or sensitive data sharing.",
      "status": "alert",
      "score_impact": 30
    },
    {
      "id": "credential-harvesting-request",
      "category": "credential_harvesting",
      "title": "PIN / OTP / Password Request",
      "description": "Explicitly asks the recipient to send, enter, or share a PIN, OTP, or secret code. Legitimate financial institutions and telcos NEVER request PINs or passwords via message.",
      "status": "alert",
      "score_impact": 40
    },
    {
      "id": "link-suspicious-present",
      "category": "suspicious_link",
      "title": "Suspicious Link Embedded in Message",
      "description": "Found 1 link(s), including unencrypted HTTP or high-abuse TLDs. Phishing smishing messages routinely direct victims to fake portals.",
      "status": "alert",
      "score_impact": 25
    }
  ],
  "extracted_urls": [
    "http://bkash-verify.xyz"
  ],
  "disclaimer": "BanglaShield uses deterministic heuristic analysis for educational scam recognition. Heuristic patterns may yield false positives or false negatives and cannot prove whether a message is genuinely authentic or fraudulent. This system does not claim to use machine learning.",
  "is_rule_based": true,
  "timestamp": "2026-10-22T00:50:00Z"
}
```

---

## Project Directory Structure

```text
BanglaShield/
├── .env.example                 # Root environment variables reference
├── .gitignore                   # Excludes .venv, node_modules, build outputs, and caches
├── README.md                    # Project documentation (this file)
├── render.yaml                  # Render Blueprint deployment specification
├── backend/                     # Python FastAPI application
│   ├── .env.example             # Backend environment template (FRONTEND_ORIGIN, PORT)
│   ├── README.md                # Dedicated backend documentation & deployment guide
│   ├── requirements.txt         # Backend Python dependencies
│   ├── run.py                   # Production-ready entry point with dynamic $PORT support
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app, CORS, error handling, logging
│   │   ├── schemas.py           # Pydantic v2 validation models
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── config.py        # Settings (schemes, length limits, CORS origins)
│   │   └── services/
│   │       ├── __init__.py
│   │       ├── heuristic_analyzer.py # Pure offline URL heuristic analysis
│   │       └── message_analyzer.py   # Multi-lingual scam message heuristic analysis
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py          # Pytest fixtures and test client
│       ├── test_health.py       # GET /health & CORS origin validation tests
│       ├── test_scanner.py      # 20 URL scanner tests
│       └── test_message_analyzer.py # 15 scam message analyzer tests
└── frontend/                    # Next.js frontend application
    ├── .env.example             # Frontend environment template (NEXT_PUBLIC_API_BASE_URL)
    ├── package.json             # Frontend dependency manifests
    ├── tsconfig.json            # TypeScript configuration
    ├── next.config.ts           # Next.js configuration
    └── src/
        ├── app/
        │   ├── layout.tsx       # Root layout & theme metadata
        │   ├── globals.css      # Dark cybersecurity CSS variables & glow utilities
        │   └── page.tsx         # Dashboard page assembling tabs & state
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.tsx   # Top navigation with live backend connection indicator
        │   │   └── Sidebar.tsx  # Modules navigation & architecture stack info
        │   ├── dashboard/
        │   │   ├── NoticeBanner.tsx # Transparent heuristic notice & expander
        │   │   └── SecurityCards.tsx# Dynamic session metrics
        │   ├── scanner/
        │   │   ├── UrlScannerForm.tsx   # Accessible URL input form with presets
        │   │   ├── RiskAnalysisPanel.tsx# URL heuristic breakdown & risk gauge
        │   │   └── RecentScans.tsx      # In-memory session history
        │   └── message/
        │       ├── MessageScannerForm.tsx   # Multiline message input with presets
        │       ├── MessageAnalysisPanel.tsx # Message heuristic breakdown & link inspector
        │       └── RecentMessages.tsx       # In-memory message session history
        ├── lib/
        │   ├── api.ts           # Typed fetch client connecting to FastAPI
        │   └── demoScanner.ts   # Client-side format validator & fallback simulator
        └── types/
            └── scanner.ts       # TypeScript interfaces matching FastAPI schemas
```

---

## Prerequisites (Windows)

- **Python:** Version `3.12+` (Tested on `Python 3.14.7`)
- **Node.js:** Version `20+` (Tested on `Node.js v24.19.0`, `npm 12.0.2`)
- **PowerShell:** Standard Windows PowerShell

---

## Local Setup & Running

### 1. Clone the Repository
```powershell
git clone https://github.com/fatinrahmantaseen-cyber/BanglaShield.git
cd BanglaShield
```

### 2. Set Up and Run the Backend
Open a PowerShell terminal:

```powershell
# Create virtual environment if not already present
python -m venv .venv

# Activate the virtual environment
.\.venv\Scripts\Activate.ps1

# Install backend dependencies
pip install -r backend/requirements.txt

# Start the FastAPI server
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```
- API Base URL: `http://127.0.0.1:8000`
- Interactive OpenAPI Documentation: `http://127.0.0.1:8000/docs`

### 3. Set Up and Run the Frontend
Open a **second** PowerShell terminal:

```powershell
# Navigate to the frontend directory
cd frontend

# Install frontend dependencies
npm install

# Start the Next.js development server
npm run dev
```
- Frontend Dashboard: `http://localhost:3000`

---

## Running Automated Tests

### Backend Test Suite (Pytest)
From the project root:

```powershell
.\.venv\Scripts\pytest.exe backend/tests -v
```
Executes **39 automated tests** covering:
- Health check endpoint verification
- Production CORS origin validation (whitelisting vs rejection)
- Baseline HTTPS and recognized Bangladesh official domains
- Unencrypted HTTP and raw IP address flags
- Regional brand impersonation and high-abuse TLDs
- Subdomain stacking and userinfo `@` delimiters
- Malformed inputs, invalid schemes, and length bounds
- Bangla, Banglish, English, and mixed-language scam patterns
- Non-punitive recognition of genuine transactional receipts and OTP warnings
- **Zero Outbound Traffic Verification:** Socket and DNS interception tests proving zero network calls are made
- Deterministic scoring consistency

### Frontend Verification (ESLint & Next.js Build)
From the `frontend/` directory:

```powershell
cd frontend

# Run TypeScript and ESLint checks
npm run lint

# Run production static build check
npm run build
```

---

## Public Deployment Guide (Vercel & Render)

BanglaShield is designed for a modern decoupled cloud deployment: the **Next.js frontend** deploys to [Vercel](https://vercel.com/) and the **FastAPI backend** deploys to [Render](https://render.com/) as a Web Service.

```
┌─────────────────────────────────┐        HTTPS Requests        ┌──────────────────────────────────┐
│         Vercel (Frontend)       │ ───────────────────────────> │         Render (Backend)         │
│  https://banglashield.vercel.app│ <─────────────────────────── │ https://banglashield.onrender.com│
└─────────────────────────────────┘        Allowed CORS          └──────────────────────────────────┘
```

### Part 1: Deploy the Backend on Render

1. **Sign In & Create Web Service:**
   - Log into your [Render Dashboard](https://dashboard.render.com/).
   - Click **New +** -> **Web Service**.
   - Connect your GitHub repository (`fatinrahmantaseen-cyber/BanglaShield`).

2. **Configure Service Settings:**
   Depending on whether you set a Root Directory:
   - **Option A (Default - Root directory left blank):**
     - **Name:** `banglashield-api` (or preferred name)
     - **Region:** Choose closest to your audience (e.g., Singapore or Frankfurt)
     - **Branch:** `main`
     - **Root Directory:** *(leave blank)*
     - **Runtime:** `Python 3`
     - **Build Command:** `pip install -r backend/requirements.txt`
     - **Start Command:** `python backend/run.py` *(or `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`)*
   - **Option B (Root directory set to `backend`):**
     - **Root Directory:** `backend`
     - **Build Command:** `pip install -r requirements.txt`
     - **Start Command:** `python run.py` *(or `uvicorn app.main:app --host 0.0.0.0 --port $PORT`)*

3. **Configure Environment Variables:**
   Under **Environment Variables**, add:
   - `PYTHON_VERSION`: `3.14.7` (or `3.12+`)
   - `FRONTEND_ORIGIN`: Your public Vercel URL (e.g. `https://banglashield.vercel.app` — no trailing slash).
     *(Tip: If deploying Render first, set this to `http://localhost:3000` temporarily, then update it once Vercel assigns your production domain).*

4. **Health Check Path:**
   - Under **Advanced Settings**, set **Health Check Path** to `/health`.
   - Render will verify that `GET /health` returns HTTP 200 before routing live traffic.

5. **Deploy & Verify:**
   - Click **Create Web Service**.
   - Once deployed, visit `https://<your-service-name>.onrender.com/health`.
   - Verify the JSON response: `{"status": "healthy", "service": "BanglaShield Cybersecurity API", "version": "0.2.0"}`.

> [!NOTE]
> **Render Free Tier Cold Starts:** Render free-tier web services spin down after 15 minutes of inactivity. When a new scan or analysis request arrives, the first request may take 30 to 60 seconds while the container initializes. The BanglaShield frontend displays an informative banner explaining this wake-up state.

---

### Part 2: Deploy the Frontend on Vercel

1. **Sign In & Import Repository:**
   - Log into your [Vercel Dashboard](https://vercel.com/).
   - Click **Add New...** -> **Project**.
   - Select your GitHub repository (`BanglaShield`).

2. **Configure Project Settings:**
   - **Framework Preset:** `Next.js` (auto-detected).
   - **Root Directory:** Click **Edit** and select `frontend`. *(Essential for Next.js monorepo detection).*
   - **Build Command:** `next build` (default).
   - **Output Directory:** `.next` (default).
   - **Install Command:** `npm install` (default).

3. **Configure Environment Variables:**
   Under **Environment Variables**, add:
   - `NEXT_PUBLIC_API_BASE_URL`: The public URL of your Render backend (e.g. `https://banglashield.onrender.com` — no trailing slash).

4. **Deploy & Verify:**
   - Click **Deploy**.
   - Once the build succeeds, visit your production Vercel URL (e.g. `https://banglashield.vercel.app`).
   - Confirm that the top navigation badge displays **FastAPI Connected**.
   - Perform a sample URL scan and message analysis to verify end-to-end communication.

---

### Part 3: Synchronize CORS

After Vercel assigns your production domain (e.g., `https://banglashield-xyz.vercel.app` or a custom domain):
1. Go to your Render backend dashboard -> **Environment**.
2. Update `FRONTEND_ORIGIN` to your exact Vercel production URL (e.g., `https://banglashield.vercel.app`).
3. If you have multiple domains (e.g. preview branch domains or custom domains), supply them comma-separated in `ALLOWED_ORIGINS`:
   `ALLOWED_ORIGINS=https://banglashield.vercel.app,https://banglashield.com`
4. Render will automatically redeploy the service with the updated origin policy.

---

## Security & Privacy Guarantees

1. **Complete Network Isolation:** Submitted target URLs and message texts are never pinged, resolved, or requested. All parsing is done in-memory via Python's standard `urllib.parse` and regex.
2. **Safe Logging (No Text Persistence):** The backend logs only operational telemetry (`input_length`, `status_code`, `risk_level`). Raw URLs and message contents are never written to disk, server logs, or third-party monitoring services.
3. **Strict Input Sanitization:** Enforces length boundaries (2048 chars for URLs, 4096 chars for messages) and rejects unsupported schemes to prevent buffer abuse.
4. **Strict CORS Whitelisting:** Cross-Origin Resource Sharing is strictly restricted to trusted frontend origins configured via `FRONTEND_ORIGIN` and `ALLOWED_ORIGINS`. Wildcard origins (`*`) are disallowed in production.

---

## Future Development Roadmap

- [x] **Phase 1: Deterministic URL Heuristic Engine & Full-Stack UI**
  - Next.js 16 cybersecurity dashboard.
  - Decoupled FastAPI backend with offline heuristic rule-set.
- [x] **Phase 2: Multi-Lingual Scam Message Analysis** (Current)
  - Rule-based detection across Bangla script, Banglish, and English.
  - Non-punitive recognition of authentic banking receipts and OTP notifications.
  - Safe extracted link inspection workflow.
- [ ] **Phase 3: Machine Learning Model Integration**
  - Train a scikit-learn / XGBoost classifier on lexical features and NLP token n-grams.
  - Hybrid scoring (Heuristics + ML Prediction).
- [ ] **Phase 4: Threat Intelligence & Reporting API**
  - PostgreSQL database for anonymous aggregated threat telemetry.
  - Community reporting endpoint for newly emerging Bangladesh phishing campaigns.
- [ ] **Phase 5: Browser Extension**
  - Lightweight Chrome/Firefox extension providing real-time warnings before users enter credentials on unverified portals.

---

## License

This project is developed for educational and cybersecurity research purposes. License information will be designated prior to the first formal public distribution.
