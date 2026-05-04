# 🏛️ ALIS - Aadhaar Lifecycle Intelligence System

A comprehensive governance platform for managing Aadhaar lifecycle, forecasting demand, and optimizing infrastructure allocation.

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Virtual Environment (venv)
- Node.js 18+ (for frontend, optional for backend-only testing)

### Start Backend (in venv)

```bash
# Activate virtual environment
.\.venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Start backend (runs on http://localhost:8000)
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

### Start Frontend (requires Node.js)

```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

### Test with Demo Interface (No Node.js Needed)

```bash
# In venv
python run_demo_server.py
# Open http://localhost:5000/demo.html
```

## 📁 Project Structure

```
Aadhaar-Hackathon/
├── backend/                    # FastAPI REST API
│   ├── app/
│   │   ├── main.py            # FastAPI app & routers
│   │   ├── routes/            # Role-based endpoints
│   │   │   ├── public.py      # Public dashboard
│   │   │   ├── citizen.py     # Citizen operations
│   │   │   ├── operator.py    # Operator workload
│   │   │   └── admin.py       # Admin analytics
│   │   ├── services/          # Business logic
│   │   │   ├── request_flow.py         # Request lifecycle
│   │   │   ├── activity_logger.py      # Event logging
│   │   │   ├── alis_connector.py       # ML integration
│   │   │   ├── lifecycle_analytics.py  # Analytics
│   │   │   └── [other services]
│   │   ├── models/            # Data models
│   │   └── schemas/           # Pydantic validation
│   └── database/              # DB layer (future)
├── frontend/                  # React + Vite
│   ├── src/
│   │   ├── pages/            # Role dashboards
│   │   ├── api/              # Backend API clients
│   │   ├── context/          # Auth state management
│   │   ├── components/       # Reusable UI
│   │   └── App.jsx           # Router setup
│   └── package.json
├── alis_core/                # ML Intelligence Engine
│   ├── lifecycle_model/      # User lifecycle tracking
│   ├── anomaly_detection/    # Pattern analysis
│   ├── risk_scoring/         # Risk quantification
│   └── forecasts/            # Demand prediction
├── data/                     # Data layer
│   ├── raw/                  # Raw CSVs (biometric, demographic, enrolment)
│   ├── processed/            # Cleaned datasets
│   └── metadata/             # Versioning & config
├── audit_logs/               # Activity trail (JSONL)
├── .github/
│   └── copilot-instructions.md  # AI Agent guidelines
├── requirements.txt          # Python dependencies
├── README.md                 # This file
└── demo.html                 # Standalone demo interface
```

## 🔌 API Overview

### Base URL
- **Backend**: http://localhost:8000
- **Docs**: http://localhost:8000/docs (Interactive Swagger UI)

### Core Endpoints

#### Public
```
GET  /                          - Health check
GET  /public/dashboard          - Public dashboard
```

#### Citizen Portal
```
POST /citizen/request                    - Submit Aadhaar request
GET  /citizen/history/download?format=   - Download history (csv/json)
GET  /citizen/requests                   - Get all requests
GET  /citizen/lifecycle-timeline         - Lifecycle data
```

#### Operator Portal
```
GET  /operator/workload              - Current workload
GET  /operator/performance           - Performance metrics
```

#### Admin Portal
```
GET  /admin/district-intelligence    - District analytics
GET  /admin/lifecycle-intelligence   - Lifecycle metrics
GET  /admin/lifecycle-stress-index   - Stress index
GET  /admin/resource-recommendation  - Resource planning
POST /admin/upload-dataset           - Upload CSV dataset
```

## 🔐 Authentication

Simple role-based authentication (can integrate with real auth later):

1. Go to `/login`
2. Enter User ID
3. Select Role: CITIZEN, OPERATOR, or ADMIN
4. Role stored in localStorage
5. Redirected to role-specific dashboard

**Test Credentials:**
| Role | User ID | Purpose |
|------|---------|---------|
| CITIZEN | CITIZEN_001 | Submit requests |
| OPERATOR | OPERATOR_001 | Monitor workload |
| ADMIN | ADMIN_001 | Analytics & planning |

## 📊 Key Features

### For Citizens
- Submit Aadhaar update requests
- Track request status in real-time
- Download activity history
- View lifecycle timeline

### For Operators
- Monitor workload and tasks
- Track performance metrics
- View stress levels
- Manage requests

### For Admins
- Advanced analytics dashboard
- Demand forecasting
- Resource recommendations
- Lifecycle stress analysis
- Dataset management & uploads

## 🤖 ALIS Core (ML Engine)

Located in `alis_core/`:

- **Lifecycle Model**: Tracks user lifecycle stages
- **Anomaly Detection**: Identifies unusual patterns
- **Risk Scoring**: Quantifies operational risk
- **Forecasts**: Predicts demand and trends

Used by admin analytics endpoints to provide intelligent insights.

## 📝 Data Flow

```
Citizen Request
    ↓
RequestFlowService (Create & UUID)
    ↓
ActivityLoggerService (Log event)
    ↓
AuditStore (Persist to JSONL)
    ↓
Response to Frontend

---

Raw Data → Data Processing → Lifecycle Analytics
    ↓
AlisConnector (ML + Scoring)
    ↓
Admin Dashboard Intelligence
```

## 🔧 Development Guide

### Adding New Endpoints

1. Create route in `backend/app/routes/[role].py`
2. Import service from `backend/app/services/`
3. Add activity logging via `ActivityLoggerService`
4. Update `frontend/src/api/` client
5. Create component in `frontend/src/pages/` or `frontend/src/components/`

### Key Files to Know

| File | Purpose |
|------|---------|
| `.github/copilot-instructions.md` | AI agent guidelines |
| `backend/app/main.py` | FastAPI app setup |
| `backend/app/services/request_flow.py` | Request lifecycle |
| `backend/app/services/alis_connector.py` | ML integration |
| `frontend/src/context/AuthContext.jsx` | Auth state |
| `frontend/src/api/` | Backend API clients |

## 🧪 Testing

### Test Backend Endpoints
1. Backend running on http://localhost:8000
2. Go to http://localhost:8000/docs
3. Try endpoints in Swagger UI

### Test Full System
1. Backend running on http://localhost:8000
2. Frontend running on http://localhost:5173
3. Login at http://localhost:5173/login
4. Use test credentials from Auth section above

## 🐛 Troubleshooting

### Backend Won't Start
```bash
# Ensure venv is activated
.\.venv\Scripts\Activate.ps1

# Check dependencies
pip install -r requirements.txt

# Try without reload
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

### Frontend Won't Load
```bash
# Clear node_modules and reinstall
cd frontend
rm -r node_modules package-lock.json
npm install

# Try different port
npm run dev -- --port 5174
```

### API Connection Errors
- Verify backend is running: http://localhost:8000
- Check `frontend/src/api/` BASE_URL matches
- Ensure CORS is enabled (it is by default)

## 📚 Documentation

- [Frontend Setup](./FRONTEND_SETUP.md) - Detailed frontend guide
- [Architecture](./docs/architecture.md) - System architecture
- [User Flows](./docs/user_flows.md) - User journeys
- [ML Logic](./docs/ml_logic.md) - ML models & algorithms
- [Copilot Instructions](./github/copilot-instructions.md) - AI agent guidelines

## 🎯 Next Steps

1. **Install Node.js** if you haven't (for full frontend experience)
2. **Run backend**: Activate venv + uvicorn
3. **Run frontend**: `npm install` + `npm run dev`
4. **Login** with test credentials
5. **Explore** each dashboard role
6. **Test APIs** via Swagger at `/docs`

## 📞 System Status

- ✅ Backend API running on http://localhost:8000
- ✅ Frontend development setup ready
- ✅ Database schema (SQLite by default)
- ✅ Audit logging with JSONL
- ⏳ Real authentication (can be added)
- ⏳ Database persistence (currently mock data)

## 🚀 Production Deployment

Frontend:
```bash
npm run build
# Output in frontend/dist/
```

Backend:
```bash
gunicorn backend.app.main:app -w 4 -b 0.0.0.0:8000
```

---

**Happy coding! 🎉**
