# BanglaShield (বাংলাশিল্ড)

BanglaShield is a cybersecurity URL scanning and scam message analysis web application built as an academic portfolio project. It lets users submit suspicious URLs or SMS/WhatsApp messages and receive deterministic heuristic risk scores, triggered security indicators, warnings, and plain-language explanations.

---

## Main Features

- **Offline URL Structural Scanner (`POST /api/v1/scan-url`):**
  - Checks whether a URL uses unencrypted `http://` or `https://`.
  - Flags raw IPv4/IPv6 literal hostnames instead of registered domains.
  - Detects `@` userinfo delimiters in the URL authority.
  - Flags Bangladesh financial and telecom brand keywords (e.g. bKash, Nagad, Rocket, Upay, Grameenphone, Robi, Banglalink, Teletalk) appearing on unofficial domains.
  - Flags high-abuse TLDs (`.xyz`, `.top`, `.buzz`, `.fit`, `.work`, `.click`, `.gq`, `.cf`, `.tk`, `.ml`), deep subdomain nesting, and non-standard ports.
- **Bangla, Banglish & English Scam Message Analyzer (`POST /api/v1/analyze-message`):**
  - Detects prize/lottery lures, coercive account-suspension urgency, PIN/OTP/password requests, and advance-fee payment demands across Bangla script, Banglish, and English.
  - Uses combination scoring so mentioning a brand name alone or sending a genuine receipt (`TrxID`, `Balance Tk`) or OTP advisory (`Do not share this OTP`) does not falsely flag a message as high risk.
  - Extracts embedded URLs safely using regex without fetching them, and lets users inspect any extracted link in the URL Scanner tab with one click.
- **Interactive Cybersecurity Dashboard:**
  - Session summary cards (Total Scans, High Risk, Suspicious, Low Risk).
  - In-memory recent scan and message history for the active browser session.
  - Sidebar navigation for URL Scanner, Message Classifier, Implemented BD Threat Patterns, and System Architecture.
  - Explicit loading, validation error, and backend-offline troubleshooting states.

---

## Technology Stack

### Frontend
- **JavaScript** (ES6+)
- **React 19** & **Next.js 16** (App Router)
- **JSX**, **HTML5**, and **standard CSS** (custom properties and semantic classes in `globals.css`)
- **Fetch API** for communication with the FastAPI backend
- **Lucide React** for UI icons

### Backend
- **Python 3.12+** (tested on Python 3.14)
- **FastAPI** for REST API routing and OpenAPI documentation
- **Pydantic** for request/response validation
- **Uvicorn** ASGI server
- **HTTPX** (used by FastAPI/Starlette test client)

### Testing & Linting
- **Pytest** for backend unit, validation, CORS, and zero-network isolation tests
- **ESLint** (`eslint-config-next`) and `next build` for frontend checks

---

## Project Structure

```text
BanglaShield/
├── .env.example                       # Reference environment variables
├── .gitignore                         # Excludes .venv, node_modules, .env*, build outputs
├── README.md                          # Project documentation
├── render.yaml                        # Render deployment blueprint
├── requirements.txt                   # Root Python requirements reference
├── backend/
│   ├── .env.example                   # Backend environment template
│   ├── README.md                      # Backend API reference
│   ├── requirements.txt               # Backend Python dependencies
│   ├── run.py                         # Uvicorn entrypoint with dynamic PORT support
│   ├── vercel.json                    # Vercel Python routing config
│   ├── api/
│   │   └── index.py                   # Vercel serverless entrypoint
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app setup, CORS, and /health endpoint
│   │   ├── schemas.py                 # Pydantic request and response models
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── config.py              # App settings, length limits, and CORS origins
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   └── scanner.py             # /api/v1/scan-url and /api/v1/analyze-message routes
│   │   └── services/
│   │       ├── __init__.py
│   │       ├── heuristic_analyzer.py  # Offline URL structural heuristic logic
│   │       └── message_analyzer.py    # Offline Bangla/Banglish/English message rules
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py                # Pytest TestClient fixture
│       ├── test_health.py             # /health and CORS tests
│       ├── test_scanner.py            # URL scanner tests
│       └── test_message_analyzer.py   # Message analyzer tests
└── frontend/
    ├── .env.example                   # Frontend environment template
    ├── eslint.config.mjs              # ESLint configuration
    ├── jsconfig.json                  # @/* import path alias
    ├── next.config.mjs                # Next.js configuration
    ├── package.json                   # Frontend dependencies and scripts
    └── src/
        ├── app/
        │   ├── globals.css            # Dark-navy cybersecurity theme stylesheet
        │   ├── layout.jsx             # Root HTML layout and page metadata
        │   └── page.jsx               # Main dashboard state and tab views
        ├── components/
        │   ├── common/
        │   │   ├── AnalysisResultParts.jsx # Reusable score header & indicator breakdown
        │   │   ├── AnalysisStates.jsx      # Reusable loading, offline error, and empty states
        │   │   └── RecentHistoryList.jsx   # Reusable session history list
        │   ├── dashboard/
        │   │   ├── ArchitectureView.jsx    # System architecture & API overview tab
        │   │   ├── NoticeBanner.jsx        # Expandable backend behavior notice
        │   │   ├── SecurityCards.jsx       # Session scan metric cards
        │   │   └── ThreatPatternsView.jsx  # Implemented URL & message rule overview tab
        │   ├── layout/
        │   │   ├── Navbar.jsx              # Top bar with live backend status badge
        │   │   └── Sidebar.jsx             # Navigation sidebar & stack summary
        │   ├── message/
        │   │   ├── MessageAnalysisPanel.jsx # Scam message analysis display
        │   │   ├── MessageScannerForm.jsx   # Message input form with presets
        │   │   └── RecentMessages.jsx       # Message session history wrapper
        │   └── scanner/
        │       ├── RecentScans.jsx          # URL session history wrapper
        │       ├── RiskAnalysisPanel.jsx    # URL risk analysis display
        │       └── UrlScannerForm.jsx       # URL input form with presets
        └── lib/
            ├── api.js                 # Fetch API client for FastAPI endpoints
            ├── riskHelpers.js         # Risk level labels and UI tone mapping
            └── validators.js          # Client-side URL format check
```

---

## Prerequisites

- **Python** `3.12+`
- **Node.js** `20+` and **npm**

---

## Installation Instructions

1. **Clone the repository:**
   ```powershell
   git clone https://github.com/fatinrahmantaseen-cyber/BanglaShield.git
   cd BanglaShield
   ```

2. **Install backend dependencies:**
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r backend/requirements.txt
   ```

3. **Install frontend dependencies:**
   ```powershell
   cd frontend
   npm install
   ```

---

## Environment Variable Setup

Environment templates are provided in `backend/.env.example` and `frontend/.env.example`. Actual `.env` files are excluded from Git via `.gitignore`.

### Backend (`backend/.env` or shell environment)
- `FRONTEND_ORIGIN`: Allowed frontend URL for CORS (e.g. `https://banglashield.vercel.app`). Local origins (`http://localhost:3000` and `http://127.0.0.1:3000`) are allowed by default.
- `ALLOWED_ORIGINS`: Optional comma-separated additional allowed origins.
- `PORT`: Server port (defaults to `8000`).

### Frontend (`frontend/.env.local`)
- `NEXT_PUBLIC_API_BASE_URL`: Base URL of the FastAPI backend without a trailing slash. Defaults to `http://127.0.0.1:8000` for local development.

---

## Running the Application

### 1. Start the Backend (Terminal 1, from project root)
```powershell
.\.venv\Scripts\Activate.ps1
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```
- API Base URL: `http://127.0.0.1:8000`
- Swagger API Docs: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

### 2. Start the Frontend (Terminal 2, from `frontend/`)
```powershell
cd frontend
npm run dev
```
- Dashboard URL: `http://localhost:3000`

---

## Running Tests & Checks

### Backend Tests (Pytest)
From the repository root:
```powershell
.\.venv\Scripts\pytest.exe backend/tests -v
```
Runs 40 automated tests covering `/health`, CORS rules, URL heuristic scoring, validation errors (`422`), message scam pattern detection, legitimate receipt/OTP handling, deterministic scoring, and zero-outbound-network guarantees.

### Python Syntax Check
```powershell
.\.venv\Scripts\python.exe -m compileall -q backend/app backend/tests backend/run.py backend/api
```

### Frontend Lint & Production Build
From `frontend/`:
```powershell
npm run lint
npm run build
```

---

## Current Limitations

- **Deterministic Heuristics Only:** BanglaShield evaluates lexical URL structure and regex/keyword patterns in messages. It does **not** use machine learning models, AI inference, or live external threat-intelligence blocklists.
- **Cannot Guarantee Safety:** A low risk score means no heuristic rules were triggered—it cannot prove a website or message is genuinely safe. Attackers can still use HTTPS and legitimate-looking domains.
- **No Persistent Storage:** Scan history is kept only in browser React state for the current session and is cleared on page reload. Raw URLs and message texts are not logged or saved to a database.
- **Zero Outbound Network Checks:** By design, the backend never resolves DNS, fetches page HTML, or inspects TLS certificates of submitted URLs.
