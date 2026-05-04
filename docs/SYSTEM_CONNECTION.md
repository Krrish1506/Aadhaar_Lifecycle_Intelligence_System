# System Overview & Connection Guide

## 🎯 What You Have

A complete **full-stack governance system** for Aadhaar infrastructure management:

```
┌─────────────────────────────────────────────────────────┐
│                   React Frontend                         │
│  (Login → Citizen/Operator/Admin Dashboards)             │
└──────────────────┬──────────────────────────────────────┘
                   │ API Calls (HTTP)
                   ↓
┌─────────────────────────────────────────────────────────┐
│              FastAPI Backend (Python)                    │
│  (REST API with 4 role-based routers)                   │
└──────────┬────────────────────┬────────────────────┬────┘
           │                    │                    │
     ┌─────↓──────┐    ┌────────↓──────┐    ┌────────↓──────┐
     │  Services  │    │  ALIS Core    │    │  Audit Logs   │
     │  (Business │    │  (ML Engine)  │    │  (JSONL)      │
     │   Logic)   │    │               │    │               │
     └────────────┘    └───────────────┘    └───────────────┘
           │
     ┌─────↓──────────────┐
     │  Data Layer        │
     │  (Raw/Processed)   │
     └────────────────────┘
```

## 🚀 Running Everything

### Setup (One-time)

```bash
# Python environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Node environment (if using full frontend)
cd frontend
npm install
cd ..
```

### Start Services

**Terminal 1 - Backend:**
```bash
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```
✅ Backend runs at: http://localhost:8000

**Terminal 2 - Frontend (requires Node.js):**
```bash
cd frontend
npm run dev
```
✅ Frontend runs at: http://localhost:5173

**OR - Demo Interface (no Node.js needed):**
```bash
.\.venv\Scripts\Activate.ps1
python run_demo_server.py
```
✅ Demo runs at: http://localhost:5000/demo.html

## 📋 Main Files Structure

### Backend (Python)
```
backend/app/
├── main.py                    # FastAPI setup with 4 routers
├── routes/
│   ├── public.py             # Public endpoints
│   ├── citizen.py            # POST /citizen/request (submit)
│   ├── operator.py           # GET /operator/workload
│   └── admin.py              # GET /admin/district-intelligence, etc.
├── services/
│   ├── request_flow.py       # Create & manage requests
│   ├── activity_logger.py    # Log all events
│   ├── alis_connector.py     # ML integration
│   └── [other services]
├── models/
│   └── request.py            # RequestStatus enum & model
└── schemas/
    └── request.py            # Pydantic validation
```

### Frontend (React)
```
frontend/src/
├── pages/
│   ├── TestPage.jsx          # Home page
│   ├── LoginPage.jsx         # Login
│   ├── CitizenDashboard.jsx  # Citizen portal
│   ├── OperatorDashboard.jsx # Operator portal
│   └── AdminDashboard.jsx    # Admin portal
├── api/
│   ├── citizenApi.js         # Call /citizen/* endpoints
│   ├── operatorApi.js        # Call /operator/* endpoints
│   └── adminApi.js           # Call /admin/* endpoints
├── context/
│   └── AuthContext.jsx       # Global auth state
├── routes/
│   └── ProtectedRoute.jsx    # Role-based protection
├── components/
│   ├── common/               # Reusable UI
│   └── charts/               # Visualizations
├── App.jsx                   # Router setup
├── main.jsx                  # Entry point with providers
└── index.css                 # Global styles
```

### Data & ML
```
alis_core/
├── lifecycle_model/          # User lifecycle stages
├── anomaly_detection/        # Pattern analysis
├── risk_scoring/             # Risk calculation
└── forecasts/                # Demand prediction

data/
├── raw/                      # CSV files (biometric, demographic, enrolment)
├── processed/                # Cleaned datasets
└── metadata/                 # Versioning & config

audit_logs/
└── activity_logs.jsonl       # All user actions logged
```

## 🔗 How Backend & Frontend Connect

### Example: Citizen Submits Request

**Frontend (React):**
```javascript
// frontend/src/pages/CitizenDashboard.jsx
const handleSubmitRequest = async () => {
  const response = await fetch('http://127.0.0.1:8000/citizen/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      citizen_id: 'CITIZEN_001',
      request_type: 'UPDATE_DEMOGRAPHIC'
    })
  });
  const data = await response.json();
  setRequest(data); // Update UI
};
```

**Backend (FastAPI):**
```python
# backend/app/routes/citizen.py
@router.post("/request")
def create_request(payload: RequestCreate):
    # 1. Create request via service
    req = RequestFlowService.initiate_request(
        citizen_id=payload.citizen_id,
        request_type=payload.request_type
    )
    
    # 2. Log activity
    ActivityLoggerService.log(
        role="CITIZEN",
        user_id=payload.citizen_id,
        action="SUBMIT_REQUEST",
        entity="aadhaar_request",
        entity_id=req.request_id,
        details={"request_type": payload.request_type}
    )
    
    # 3. Return response
    return req.__dict__
```

**Audit Trail (JSONL):**
```json
{
  "timestamp": "2026-01-17T10:30:45.123456",
  "role": "CITIZEN",
  "user_id": "CITIZEN_001",
  "action": "SUBMIT_REQUEST",
  "entity": "aadhaar_request",
  "entity_id": "550e8400-e29b-41d4-a716-446655440000",
  "details": {"request_type": "UPDATE_DEMOGRAPHIC"}
}
```

## 🎨 User Flows

### Flow 1: Citizen Submits Request
```
TestPage → Login → CitizenDashboard
           ↓
    Submit Request Form
           ↓
    API: POST /citizen/request
           ↓
    Backend: RequestFlowService
           ↓
    Log: ActivityLoggerService
           ↓
    Save: audit_logs.jsonl
           ↓
    Response: Show request ID & status
```

### Flow 2: Admin Views Analytics
```
TestPage → Login → AdminDashboard
           ↓
    Query: State = "Karnataka", District = "Bangalore"
           ↓
    API: GET /admin/lifecycle-intelligence
           ↓
    Backend: LifecycleAnalyticsService
           ↓
    ALIS Core: Compute metrics
           ↓
    AlisConnector: Combine scores
           ↓
    Response: Show charts & recommendations
```

### Flow 3: Operator Checks Workload
```
TestPage → Login → OperatorDashboard
           ↓
    API: GET /operator/workload
           ↓
    Backend: OperatorWorkloadService
           ↓
    Response: Show tasks, performance, stress level
```

## 🧪 Testing the System

### Quick Checks

**1. Backend is running?**
```bash
curl http://localhost:8000/
# Should return: {"status":"ALIS Backend Running"}
```

**2. API docs accessible?**
Go to: http://localhost:8000/docs
See all endpoints with "Try it out" buttons

**3. Frontend is running?**
Go to: http://localhost:5173 or http://localhost:5000/demo.html
Should see home page with login button

### Manual Testing

**Scenario: Submit citizen request**
1. Go to http://localhost:5173/login
2. Enter: `CITIZEN_001`, select role `CITIZEN`
3. Click "Go to Citizen Dashboard"
4. Fill form and click "Submit Request"
5. See response with request ID

**Scenario: Test via Demo Interface**
1. Go to http://localhost:5000/demo.html
2. Click "Check Backend Status"
3. Should see connection info
4. Fill "Citizen ID": `CITIZEN_001`
5. Click "Submit Request"

**Scenario: View API Docs**
1. Go to http://localhost:8000/docs
2. Click any endpoint (e.g., `/citizen/request`)
3. Click "Try it out"
4. Fill parameters, click "Execute"

## 📊 Key Concepts

### RequestStatus Lifecycle
```
INITIATED → SUBMITTED → UNDER_REVIEW → {CLARIFICATION, APPROVED, REJECTED} → COMPLETED
```

### Role-Based Access
```
CITIZEN     → Can submit requests, view history, download records
OPERATOR    → Can view workload, performance, manage tasks
ADMIN       → Can access analytics, forecasts, upload datasets
```

### Audit-First Design
Every action is logged with:
- `timestamp`: When it happened
- `role`: Who did it
- `user_id`: Which user
- `action`: What they did (SUBMIT_REQUEST, APPROVE, etc.)
- `entity`: What was affected (aadhaar_request, dataset, etc.)
- `entity_id`: Which specific entity
- `details`: Extra context

## 🔐 Security Considerations (For Production)

- [ ] Replace localStorage auth with JWT tokens
- [ ] Add HTTPS/SSL certificates
- [ ] Implement database (currently mock data)
- [ ] Add rate limiting
- [ ] Encrypt sensitive data
- [ ] Add proper error handling & validation
- [ ] Implement RBAC on backend

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `PROJECT_README.md` | Full project overview |
| `FRONTEND_SETUP.md` | Frontend installation guide |
| `FRONTEND_ARCHITECTURE.md` | Frontend components & patterns |
| `SYSTEM_CONNECTION.md` | This file - how everything connects |
| `.github/copilot-instructions.md` | AI agent guidelines |

## 🎯 What's Working

✅ FastAPI backend with role-based routers
✅ React frontend with authentication
✅ API clients for all endpoints
✅ Audit logging system (JSONL)
✅ ML intelligence engine integration
✅ Demo interface (no dependencies)
✅ Role-based access control
✅ Request lifecycle management

## ⏳ What Needs Implementation

⏳ Database persistence (currently in-memory/file)
⏳ Real authentication system (JWT/OAuth)
⏳ Production deployment
⏳ More ML model implementations
⏳ Advanced error handling
⏳ Unit & integration tests

## 🚀 Next Steps

1. **If Node.js is installed**: Run full React frontend
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

2. **If Node.js not installed**: Use demo interface
   ```bash
   python run_demo_server.py
   # Open http://localhost:5000/demo.html
   ```

3. **Explore API docs**: http://localhost:8000/docs

4. **Test endpoints** with sample data

5. **Review code** in `.github/copilot-instructions.md` for architecture

---

**You now have a complete, working ALIS system!** 🎉
