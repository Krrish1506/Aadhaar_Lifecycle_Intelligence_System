# Main Files Summary & Quick Reference

## 📚 Documentation Files (Read These First)

| File | Purpose | Read When |
|------|---------|-----------|
| `PROJECT_README.md` | Complete project overview | First - understand what you have |
| `SYSTEM_CONNECTION.md` | How backend & frontend connect | Second - understand the flow |
| `FRONTEND_SETUP.md` | Frontend installation & config | Before running frontend |
| `FRONTEND_ARCHITECTURE.md` | Frontend components & patterns | When modifying frontend |
| `ARCHITECTURE_DIAGRAMS.md` | Visual system architecture | For visual understanding |
| `.github/copilot-instructions.md` | AI agent guidelines | For development help |

## 🐍 Backend (Python) - Main Files

### Entry Point
```
backend/app/main.py                    # FastAPI app, register 4 routers
```

### Routes (API Endpoints)
```
backend/app/routes/
├── public.py                           # GET / (health check)
├── citizen.py                          # POST /citizen/request
├── operator.py                         # GET /operator/workload
└── admin.py                            # GET /admin/lifecycle-intelligence
```

### Business Logic
```
backend/app/services/
├── request_flow.py                     # Create requests with UUID
├── activity_logger.py                  # Log all activities
├── alis_connector.py                   # ML + scoring
├── lifecycle_analytics.py              # Compute metrics
└── [other services]
```

### Data Models & Validation
```
backend/app/models/request.py           # RequestStatus enum
backend/app/schemas/request.py          # Pydantic validation

backend/app/services/
├── audit_store.py                      # JSONL persistence
├── data_builder.py                     # CSV processing
└── data_upload.py                      # Admin dataset upload
```

## ⚛️ Frontend (React/JavaScript) - Main Files

### Entry Points
```
frontend/index.html                     # HTML template
frontend/src/main.jsx                   # React entry with providers
```

### Routing & Layout
```
frontend/src/App.jsx                    # Router setup, 5 routes
frontend/src/pages/
├── TestPage.jsx                        # Home page (/)
├── LoginPage.jsx                       # Auth entry (/login)
├── CitizenDashboard.jsx                # Citizen portal (/citizen)
├── OperatorDashboard.jsx               # Operator portal (/operator)
└── AdminDashboard.jsx                  # Admin portal (/admin)
```

### State Management
```
frontend/src/context/AuthContext.jsx    # Global auth state
frontend/src/routes/ProtectedRoute.jsx  # Route protection
```

### API Communication
```
frontend/src/api/
├── citizenApi.js                       # /citizen/* calls
├── operatorApi.js                      # /operator/* calls
└── adminApi.js                         # /admin/* calls
```

### UI Components
```
frontend/src/components/
├── common/
│   ├── StatCard.jsx                    # Metric display cards
│   └── [other UI components]
└── charts/
    ├── CitizenLifecycleTimelineChart.jsx
    ├── OperatorWorkloadChart.jsx
    └── ResourceRecommendationChart.jsx
```

### Styling
```
frontend/src/index.css                  # Global CSS + variables
```

### Configuration
```
frontend/package.json                   # Dependencies
frontend/vite.config.js                 # Vite config with proxy
frontend/index.html                     # HTML structure
```

## 🤖 ML Engine (ALIS Core)

```
alis_core/
├── lifecycle_model/                    # User lifecycle stages
├── anomaly_detection/                  # Pattern analysis
├── risk_scoring/                       # Risk calculation
└── forecasts/                          # Demand prediction
```

## 💾 Data & Persistence

```
data/
├── raw/
│   ├── biometric/                      # Biometric CSVs
│   ├── demographic/                    # Demographic CSVs
│   └── enrolment/                      # Enrolment CSVs
├── processed/
│   ├── biometric_master_CLEAN.csv      # Processed biometric
│   ├── demographic_master_CLEAN.csv    # Processed demographic
│   └── enrolment_master_CLEAN.csv      # Processed enrolment
├── metadata/
│   └── dataset_versions.json           # Version tracking
├── infrastructure/
│   └── manual.json                     # Configuration
└── requests/
    └── requests.json                   # Request storage

audit_logs/
└── activity_logs.jsonl                 # Audit trail (append-only)
```

## 🚀 Startup Files

```
run_demo_server.py                      # HTTP server for demo.html
demo.html                               # Standalone demo interface
```

## 📋 Environment Setup

```
requirements.txt                        # Python dependencies
.venv/                                  # Virtual environment directory
frontend/package.json                   # Node dependencies
```

## 🎯 How to Find Things

### "I want to add a new endpoint"
1. Backend: Check `backend/app/routes/*.py` for route structure
2. Service: Look at `backend/app/services/` for business logic pattern
3. Frontend: Add client in `frontend/src/api/citizenApi.js` (or operator/admin)
4. Component: Create page in `frontend/src/pages/`

### "I want to modify authentication"
→ `frontend/src/context/AuthContext.jsx` (frontend)
→ `backend/app/routes/` (add token validation)

### "I want to add logging"
→ `backend/app/services/activity_logger.py`
→ Call: `ActivityLoggerService.log(role, user_id, action, entity, entity_id, details)`

### "I want to add a new dashboard"
1. Create page: `frontend/src/pages/NewDashboard.jsx`
2. Add route in `App.jsx`
3. Add API client: `frontend/src/api/newApi.js`
4. Create backend endpoint: `backend/app/routes/newrole.py`

### "I want to improve styling"
→ `frontend/src/index.css` (global)
→ Or add component-specific styles inline

### "I want to check audit logs"
→ `audit_logs/activity_logs.jsonl`
→ Each line is a JSON event

### "I want to process data"
→ `backend/app/services/data_builder.py`
→ Update `FILES_TO_PROCESS` dict with file paths

## 📊 File Size Reference

```
Backend Code:       ~2-3 KB per service
Frontend Code:      ~1-2 KB per component
Config Files:       ~1 KB each
Data Files:         Variable (MBs for CSVs)
```

## 🔗 Key Dependencies

### Backend
- **FastAPI**: Web framework
- **Pydantic**: Data validation
- **Pandas**: Data processing
- **scikit-learn**: ML models

### Frontend
- **React**: UI library
- **React Router**: Routing
- **Axios**: HTTP client
- **Vite**: Build tool

## 🎨 File Organization Philosophy

- **By Role**: Routes & dashboards separated by user role
- **By Layer**: Services separate from routes
- **By Concern**: Models, schemas, services each have purpose
- **By Feature**: Frontend pages, components grouped by feature

## 🔄 Typical Development Workflow

```
1. Read PROJECT_README.md (understand project)
2. Read SYSTEM_CONNECTION.md (understand flow)
3. Check backend/.github/copilot-instructions.md (best practices)
4. Modify backend/app/services/ (add business logic)
5. Modify backend/app/routes/ (add endpoint)
6. Test via http://localhost:8000/docs
7. Modify frontend/src/api/ (add client)
8. Modify frontend/src/pages/ or components/ (add UI)
9. Test frontend at http://localhost:5173
10. Check audit_logs/activity_logs.jsonl (verify logging)
```

## ✅ Verification Checklist

- [ ] Backend running: http://localhost:8000 ✓
- [ ] API docs accessible: http://localhost:8000/docs ✓
- [ ] Frontend running: http://localhost:5173 (if Node.js installed)
- [ ] Demo running: http://localhost:5000/demo.html ✓
- [ ] Can login with test credentials ✓
- [ ] Can submit citizen request ✓
- [ ] Activity logged in audit_logs.jsonl ✓

## 🆘 Quick Troubleshooting

| Issue | Check File |
|-------|-----------|
| Backend won't start | `backend/app/main.py` |
| API endpoint 404 | `backend/app/routes/[role].py` |
| Frontend won't load | `frontend/src/main.jsx` |
| Can't login | `frontend/src/context/AuthContext.jsx` |
| API calls fail | `frontend/src/api/[role]Api.js` |
| No audit logs | `backend/app/services/activity_logger.py` |
| Data not processing | `backend/app/services/data_builder.py` |

---

**Start with `PROJECT_README.md` → `SYSTEM_CONNECTION.md` → Explore code!**
