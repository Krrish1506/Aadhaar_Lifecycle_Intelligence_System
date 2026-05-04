# ALIS — Phase 1 Project Health Check Report

**Project:** Aadhaar Lifecycle Intelligence System (ALIS)
**Audit Date:** 2026-05-04
**Auditor:** Antigravity (Senior Engineer + Product Architect)

---

## Overall Status: ⚠️ MINOR ISSUES

The system is architecturally solid and largely production-ready.
Three non-blocking issues identified. Core functionality works correctly.

---

## BACKEND (FastAPI)

### ✅ Route Registration — All 5 Routers Confirmed

| Prefix | Router File | Status |
|--------|------------|--------|
| `/api/auth` | `auth.py` | ✅ Registered |
| `/api/public` | `public.py` | ✅ Registered |
| `/api/citizen` | `citizen.py` | ✅ Registered |
| `/api/operator` | `operator.py` | ✅ Registered |
| `/api/admin` | `admin.py` | ✅ Registered |

### ✅ Service Layer — All 23 Services Present & Importable

- **ML stack:** `ml_predictions.py`, `anomaly_detection.py`, `seasonality_analysis.py`,
  `cluster_analysis.py`, `policy_engine.py` ✅
- **Workflow stack:** `approval_workflow_service.py`, `activity_logger.py`,
  `audit_store.py`, `history_download_service.py` ✅
- **Core stack:** `data_upload.py`, `auth_service.py`, `request_flow.py` ✅

### ✅ Data Paths — Correctly Resolved

Both `data_upload.py` and `ml_predictions.py` use:
```python
Path(__file__).resolve().parents[3] / "data" / "processed"
```
This correctly targets the root-level `data/processed/` folder.

All three required CSVs confirmed **present**:
- `data/processed/biometric_master_CLEAN.csv`    ✅ (~82 MB)
- `data/processed/demographic_master_CLEAN.csv`  ✅ (~91 MB)
- `data/processed/enrolment_master_CLEAN.csv`    ✅ (~45 MB)

### ✅ Auth System
- `backend/database/users.json` — exists ✅
- `auth_service.py` — loads and authenticates correctly ✅

### ✅ CORS
Wildcard + specific origins (`localhost:5173`, `localhost:5174`) configured. No blocking issues.

### ✅ Audit Trail Paths
- `AuditStore` → `audit_logs/activity_logs.jsonl`
- `ApprovalWorkflowService` → `audit_logs/approval_workflow.jsonl`
- Both directories auto-created at runtime. No pre-creation needed. ✅

---

## ⚠️ ISSUES FOUND

### Issue 1 — Pydantic v1 API in `core/config.py` (LOW — Latent, Not Currently Breaking)

**File:** `backend/app/core/config.py`, Line 1

```python
# ❌ CURRENT — Pydantic v2 removed BaseSettings from main module
from pydantic import BaseSettings

# ✅ FIX (1 line change)
from pydantic_settings import BaseSettings
```

> **Impact:** This file is NOT imported by any active route, so the server won't crash today.
> But if any future code imports it, it will raise an `ImportError` immediately.
> Fix takes 10 seconds.

---

### Issue 2 — Vite Proxy Rewrite Misconfiguration (LOW — Latent, Not Currently Breaking)

**File:** `frontend/vite.config.js`

The Vite proxy is configured to strip `/api` from request paths:
```js
rewrite: (path) => path.replace(/^\/api/, '')
```

However, all API files use **absolute URLs** (`http://localhost:8000/api`), which bypass the
proxy entirely. The rewrite rule is logically inverted relative to the actual strategy.

> **Impact:** No immediate breakage since absolute URLs are used. If anyone switches to
> relative URLs for production deployment, all API calls will break.

---

### Issue 3 — 7 Citizen API Calls With No Backend Endpoints (MEDIUM)

**File:** `frontend/src/api/citizenApi.js`

The following methods call routes that **do not exist** in `backend/app/routes/citizen.py`
and will return HTTP 404 if triggered:

| Frontend API Call | Backend Route | Status |
|-------------------|--------------|--------|
| `GET /citizen/requests` | — | ❌ Missing |
| `GET /citizen/history` | — | ❌ Missing |
| `GET /citizen/status` | — | ❌ Missing |
| `PUT /citizen/profile` | — | ❌ Missing |
| `GET /citizen/service-centers` | — | ❌ Missing |
| `POST /citizen/appointment` | — | ❌ Missing |
| `GET /citizen/request/{id}/track` | — | ❌ Missing |

> **Impact:** If CitizenDashboard.jsx calls any of these methods, the UI will show errors.
> Core citizen endpoints that DO work: `POST /citizen/request` and all `/citizen/approval/*` routes.

---

## DATA LAYER — Folder Structure Validated

```
data/
├── audit/                              ✅ (runtime populated)
├── infrastructure/
│   ├── manual.json                     ✅
│   └── uploaded/                       ✅
├── metadata/                           ✅
├── processed/
│   ├── biometric_master_CLEAN.csv      ✅ 82 MB
│   ├── demographic_master_CLEAN.csv    ✅ 91 MB
│   └── enrolment_master_CLEAN.csv      ✅ 45 MB
└── requests/                           ✅
```

---

## FRONTEND (React + Vite)

| Item | Status |
|------|--------|
| `App.jsx` routing | ✅ Clean — all 4 pages imported |
| `ProtectedRoute.jsx` role-based redirect | ✅ Citizen / Operator / Admin |
| `adminApi.js` ↔ backend endpoints | ✅ All aligned |
| `operatorApi.js` ↔ backend endpoints | ✅ All aligned |
| `authApi.js` ↔ backend `/api/auth/login` | ✅ Aligned |
| `approvalApi.js` ↔ backend approval routes | ✅ Aligned |
| `anomalyApi.js` ↔ `/api/admin/anomaly-detection` | ✅ Aligned |
| `seasonalityApi.js` ↔ `/api/admin/seasonality-analysis` | ✅ Aligned |
| React 18, recharts v3, tailwindcss v3, vite v5 | ✅ Compatible |

---

## Summary of Issues

| # | Severity | File | Issue | Fix Effort |
|---|---------|------|-------|-----------|
| 1 | ⚠️ LOW | `backend/app/core/config.py:1` | Pydantic v1 `BaseSettings` — latent, not yet imported | 1 line |
| 2 | ⚠️ LOW | `frontend/vite.config.js` | Proxy rewrite inconsistent with absolute URL strategy | Cosmetic |
| 3 | ⚠️ MEDIUM | `frontend/src/api/citizenApi.js` | 7 API calls hit non-existent backend routes → 404 | Backend stubs |

---

## What Is Fully Working ✅

- All 5 backend routers registered and importable
- All 23 service files with correct cross-imports
- ML data layer — 3 CSVs (~219 MB total) ready for `ml_predictions.py`
- Auth system — role-based login (Citizen / Operator / Admin)
- **Complete approval workflow:** Citizen → Operator → Admin (end-to-end)
- **Admin intelligence APIs:**
  - Lifecycle Intelligence (LSI)
  - Resource Recommendation
  - Anomaly Detection (Isolation Forest)
  - Seasonality Analysis
  - Cluster Analysis (K-Means)
  - Policy Engine
- CORS configured correctly
- Audit trail system (JSONL-based, auto-creating directories)
- CSV Data Upload system (overwrite for all 3 dataset types)
- Role-based frontend routing and protection
- Frontend dependencies fully compatible and installed
