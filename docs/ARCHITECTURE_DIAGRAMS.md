# ALIS System Architecture Diagram

## Complete System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   CITIZEN    │  │  OPERATOR    │  │    ADMIN     │           │
│  │   Portal     │  │   Portal     │  │   Portal     │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                              ↑ HTTP/REST
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)                      │
│                                                                  │
│  ┌────────────────────────────────────────────────────┐         │
│  │ App.jsx (Router)                                   │         │
│  │  ├── Routes (5 endpoints)                          │         │
│  │  ├── ProtectedRoute (role check)                   │         │
│  │  └── AuthContext (auth state)                      │         │
│  └────────────────────────────────────────────────────┘         │
│         ↑                              ↑                         │
│    Components              API Clients (axios)                  │
│    ├── Pages               ├── citizenApi.js                    │
│    │   ├── TestPage        ├── operatorApi.js                   │
│    │   ├── LoginPage       └── adminApi.js                      │
│    │   ├── CitizenDashboard                                     │
│    │   ├── OperatorDashboard                                    │
│    │   └── AdminDashboard                                       │
│    └── Components                                               │
│        ├── Charts                                               │
│        └── Common UI                                            │
└─────────────────────────────────────────────────────────────────┘
                              ↑ HTTP/REST
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  BACKEND (FastAPI + Python)                     │
│                                                                  │
│  ┌─────────────────────────────────────────────────┐            │
│  │ main.py (FastAPI Application)                   │            │
│  │ ├── CORS enabled                                │            │
│  │ ├── 4 Route Routers                             │            │
│  │ └── Error handlers                              │            │
│  └──────────────────────────────────────────────────┘            │
│         ↓                                                        │
│  ┌──────────────┬────────────┬──────────────┬──────────────┐    │
│  │ public.py    │ citizen.py │ operator.py  │ admin.py     │    │
│  ├──────────────┼────────────┼──────────────┼──────────────┤    │
│  │ GET /        │ POST /req  │ GET /wload   │ GET /intelli │    │
│  │ GET /public/ │ GET /hist  │ GET /perf    │ POST /upload │    │
│  │ dashboard    │ GET /reqs  │              │ GET /resource│    │
│  │              │ GET /tline │              │ GET /lsi     │    │
│  └──────────────┴────────────┴──────────────┴──────────────┘    │
│                              ↓                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                 SERVICES LAYER                         │     │
│  │                                                        │     │
│  │  ┌──────────────┐  ┌──────────────┐                  │     │
│  │  │ request_     │  │ activity_    │ ← audit logging  │     │
│  │  │ flow.py      │  │ logger.py    │                  │     │
│  │  │ (Create)     │  │ (Log event)  │                  │     │
│  │  └──────────────┘  └──────────────┘                  │     │
│  │         ↓                                              │     │
│  │  ┌──────────────────────────────────────────┐        │     │
│  │  │ alis_connector.py (ML Integration)       │        │     │
│  │  │ ├── Get analytics                        │        │     │
│  │  │ ├── Compute risk score                   │        │     │
│  │  │ └── Add anomaly flags                    │        │     │
│  │  └──────────────────────────────────────────┘        │     │
│  │         ↓                                              │     │
│  │  ┌────────────────────────────────────────────┐       │     │
│  │  │ Other Services:                            │       │     │
│  │  │ ├── lifecycle_analytics.py                │       │     │
│  │  │ ├── data_builder.py                       │       │     │
│  │  │ ├── demand_forecasting.py                 │       │     │
│  │  │ ├── resource_recommendation.py            │       │     │
│  │  │ └── [more services]                       │       │     │
│  │  └────────────────────────────────────────────┘       │     │
│  └────────────────────────────────────────────────────────┘     │
│         ↓                                                        │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                ALIS CORE (ML Engine)                   │     │
│  │                                                        │     │
│  │  ┌─────────────────┐  ┌───────────────────┐          │     │
│  │  │ lifecycle_model │  │ anomaly_detection │          │     │
│  │  │                 │  │                   │          │     │
│  │  │ - Stage tracks  │  │ - Pattern match   │          │     │
│  │  │ - Timeline      │  │ - Outliers        │          │     │
│  │  └─────────────────┘  └───────────────────┘          │     │
│  │                                                        │     │
│  │  ┌─────────────────┐  ┌───────────────────┐          │     │
│  │  │ risk_scoring    │  │ forecasts         │          │     │
│  │  │                 │  │                   │          │     │
│  │  │ - Risk calc     │  │ - Demand forecast │          │     │
│  │  │ - Thresholds    │  │ - Trends          │          │     │
│  │  └─────────────────┘  └───────────────────┘          │     │
│  │                                                        │     │
│  └────────────────────────────────────────────────────────┘     │
│         ↓                                                        │
│  ┌────────────────────────────────────────────────────────┐     │
│  │              DATA & PERSISTENCE                        │     │
│  │                                                        │     │
│  │  ┌──────────────────────────────────────────┐         │     │
│  │  │ audit_store.py → audit_logs.jsonl        │         │     │
│  │  │ (Append-only activity trail)             │         │     │
│  │  └──────────────────────────────────────────┘         │     │
│  │         ↓                                              │     │
│  │  ┌──────────────────────────────────────────┐         │     │
│  │  │ data/ (File system storage)              │         │     │
│  │  │ ├── raw/                                 │         │     │
│  │  │ │   ├── biometric/        (API CSVs)     │         │     │
│  │  │ │   ├── demographic/      (API CSVs)     │         │     │
│  │  │ │   └── enrolment/        (API CSVs)     │         │     │
│  │  │ ├── processed/                           │         │     │
│  │  │ │   ├── biometric_master_CLEAN.csv       │         │     │
│  │  │ │   ├── demographic_master_CLEAN.csv     │         │     │
│  │  │ │   └── enrolment_master_CLEAN.csv       │         │     │
│  │  │ └── metadata/                            │         │     │
│  │  │     └── dataset_versions.json            │         │     │
│  │  └──────────────────────────────────────────┘         │     │
│  │                                                        │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
```

## Request Flow Diagram

```
CITIZEN SUBMITS REQUEST
  │
  ├─→ Frontend: CitizenDashboard
  │     └─→ Form: citizen_id, request_type
  │
  ├─→ API Call: POST /citizen/request
  │     │ Headers: Content-Type: application/json
  │     └─ Body: { "citizen_id": "...", "request_type": "..." }
  │
  ├─→ Backend: citizen.py route
  │     │
  │     ├─→ RequestFlowService.initiate_request()
  │     │     └─ Create: UUID, status=INITIATED, timestamps
  │     │
  │     ├─→ ActivityLoggerService.log()
  │     │     │ Params: role, user_id, action, entity, entity_id, details
  │     │     │
  │     │     └─→ AuditStore.write()
  │     │           └─ Append JSON line to audit_logs.jsonl
  │     │
  │     └─→ Return: RequestResponse (request_id, status, timestamps)
  │
  ├─→ Frontend: Receive response
  │     └─ Show request_id & confirmation
  │
  └─→ Audit Trail (JSONL)
        {
          "timestamp": "2026-01-17T10:30:45",
          "role": "CITIZEN",
          "user_id": "CITIZEN_001",
          "action": "SUBMIT_REQUEST",
          "entity": "aadhaar_request",
          "entity_id": "550e8400-e29b-41d4-a716-446655440000",
          "details": {"request_type": "UPDATE_DEMOGRAPHIC"}
        }
```

## Authentication Flow

```
USER ACCESSES SYSTEM
  │
  ├─→ Frontend: TestPage (/)
  │     └─ Prompt: "Login to Continue"
  │
  ├─→ User: Click "Login"
  │     └─ Navigate to: /login
  │
  ├─→ Frontend: LoginPage
  │     │ Form Fields:
  │     │ - User ID input
  │     │ - Role selector (CITIZEN|OPERATOR|ADMIN)
  │     │ - Submit button
  │     │
  │     └─ User enters: "CITIZEN_001", selects "CITIZEN"
  │
  ├─→ AuthContext.login({ user_id, role })
  │     │ Store in localStorage: auth_user
  │     │ Update global auth state
  │     │
  │     └─→ localStorage:
  │         {
  │           "auth_user": {
  │             "user_id": "CITIZEN_001",
  │             "role": "CITIZEN"
  │           }
  │         }
  │
  ├─→ Navigate to: /citizen (role-based redirect)
  │     │
  │     └─→ ProtectedRoute checks:
  │         ├─ Is user authenticated? ✓
  │         └─ Is role in allowedRoles? ✓ (CITIZEN allowed)
  │
  └─→ Show: CitizenDashboard
        All subsequent API calls use user.user_id from context
```

## Data Processing Pipeline

```
RAW DATA INPUT
  │
  ├─→ data/raw/
  │     ├─ biometric/
  │     ├─ demographic/
  │     └─ enrolment/
  │
  ├─→ AadhaarDataBuilder.process_files()
  │     │ 1. Load CSV with pd.read_csv()
  │     │ 2. Parse dates: dayfirst=True
  │     │ 3. Clean data
  │     │ 4. Validate
  │     │ 5. Combine files
  │     │
  │     └─→ Output: Cleaned CSVs
  │
  ├─→ data/processed/
  │     ├─ biometric_master_CLEAN.csv
  │     ├─ demographic_master_CLEAN.csv
  │     └─ enrolment_master_CLEAN.csv
  │
  ├─→ ML Pipeline (alis_core/)
  │     ├─ Load processed data
  │     ├─ Compute lifecycle metrics
  │     ├─ Detect anomalies
  │     ├─ Calculate risk scores
  │     └─ Generate forecasts
  │
  └─→ Admin Dashboard
        Display: Intelligence, forecasts, recommendations
```

## Component Hierarchy

```
App (Root)
├── Router
│   └── Routes
│       ├── Route: / → TestPage
│       ├── Route: /login → LoginPage
│       ├── Route: /citizen → ProtectedRoute → CitizenDashboard
│       │   ├── StatCard (multiple)
│       │   ├── CitizenLifecycleTimelineChart
│       │   └── Request List
│       ├── Route: /operator → ProtectedRoute → OperatorDashboard
│       │   ├── KPI Cards
│       │   └── OperatorWorkloadChart
│       └── Route: /admin → ProtectedRoute → AdminDashboard
│           ├── ResourceRecommendationChart
│           └── Analytics Display
│
└── AuthProvider (Context)
    └── AuthContext.Provider
        └── user, login, logout
```

## Port Usage

```
Frontend (Vite):        http://localhost:5173
Backend (FastAPI):      http://localhost:8000
Demo Server:            http://localhost:5000
API Docs (Swagger):     http://localhost:8000/docs
```

## Database Schema (Current - File-based)

```
FileSystem:
├── audit_logs/
│   └── activity_logs.jsonl        # Activity audit trail
├── data/
│   ├── raw/
│   │   ├── biometric/
│   │   ├── demographic/
│   │   └── enrolment/
│   ├── processed/
│   │   ├── biometric_master_CLEAN.csv
│   │   ├── demographic_master_CLEAN.csv
│   │   └── enrolment_master_CLEAN.csv
│   ├── metadata/
│   │   └── dataset_versions.json
│   ├── infrastructure/
│   │   └── manual.json
│   └── requests/
│       └── requests.json

Future:
├── PostgreSQL (main database)
├── Redis (cache)
└── S3 (blob storage)
```

---

This architecture ensures:
- ✅ Clear separation of concerns
- ✅ Audit-first design
- ✅ Role-based access control
- ✅ Scalable service layer
- ✅ ML integration ready
- ✅ Future-proof database design
