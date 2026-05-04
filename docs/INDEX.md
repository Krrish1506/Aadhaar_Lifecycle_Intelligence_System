# 🏛️ ALIS Project - Complete Index & Getting Started Guide

Welcome to the **Aadhaar Lifecycle Intelligence System (ALIS)** - a comprehensive governance platform for managing Aadhaar infrastructure, demand forecasting, and lifecycle analytics.

## 🎯 Start Here (Choose Your Path)

### 👤 I'm New - Show Me Everything!
1. Read: [PROJECT_README.md](PROJECT_README.md) - Complete overview
2. View: [ARCHITECTURE_DIAGRAMS.md](ARCHITECTURE_DIAGRAMS.md) - Visual system design
3. Understand: [SYSTEM_CONNECTION.md](SYSTEM_CONNECTION.md) - How it all connects
4. Reference: [MAIN_FILES_SUMMARY.md](MAIN_FILES_SUMMARY.md) - File locations

### 🚀 I Want to Run It Now!
**Backend (Python, no Node.js needed):**
```bash
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```
→ Open: http://localhost:8000/docs

**Demo Interface (no dependencies):**
```bash
.\.venv\Scripts\Activate.ps1
python run_demo_server.py
```
→ Open: http://localhost:5000/demo.html

**Full Frontend (requires Node.js):**
```bash
cd frontend
npm install
npm run dev
```
→ Open: http://localhost:5173

### 💻 I Want to Modify the Code
1. Check: [FRONTEND_ARCHITECTURE.md](FRONTEND_ARCHITECTURE.md) - Frontend patterns
2. Check: [.github/copilot-instructions.md](.github/copilot-instructions.md) - Development guidelines
3. Find the file in [MAIN_FILES_SUMMARY.md](MAIN_FILES_SUMMARY.md)
4. Make changes

### 🤔 I Have Questions
- **What does this system do?** → [PROJECT_README.md](PROJECT_README.md)
- **How does frontend connect to backend?** → [SYSTEM_CONNECTION.md](SYSTEM_CONNECTION.md)
- **Where is [specific file]?** → [MAIN_FILES_SUMMARY.md](MAIN_FILES_SUMMARY.md)
- **How do I add a new feature?** → [.github/copilot-instructions.md](.github/copilot-instructions.md)
- **Show me the architecture** → [ARCHITECTURE_DIAGRAMS.md](ARCHITECTURE_DIAGRAMS.md)

---

## 📚 Documentation Index

### Overview Documents
| Document | Contents | Read Time |
|----------|----------|-----------|
| [PROJECT_README.md](PROJECT_README.md) | Full project overview, setup, features | 10 min |
| [MAIN_FILES_SUMMARY.md](MAIN_FILES_SUMMARY.md) | File locations & quick reference | 5 min |
| [SYSTEM_CONNECTION.md](SYSTEM_CONNECTION.md) | How backend & frontend connect | 8 min |
| [ARCHITECTURE_DIAGRAMS.md](ARCHITECTURE_DIAGRAMS.md) | Visual system design & flows | 7 min |

### Setup & Configuration
| Document | Contents | When to Read |
|----------|----------|--------------|
| [FRONTEND_SETUP.md](FRONTEND_SETUP.md) | Frontend installation & config | Before running frontend |
| [FRONTEND_ARCHITECTURE.md](FRONTEND_ARCHITECTURE.md) | Frontend components & patterns | When modifying frontend |
| [.github/copilot-instructions.md](.github/copilot-instructions.md) | Development guidelines | When coding |

### Original Project Docs
| Document | Location | Contents |
|----------|----------|----------|
| Architecture | [docs/architecture.md](docs/architecture.md) | System design |
| User Flows | [docs/user_flows.md](docs/user_flows.md) | User journeys |
| ML Logic | [docs/ml_logic.md](docs/ml_logic.md) | ML models |

---

## 🗂️ Project Structure at a Glance

```
Aadhaar-Hackathon/
├── 📚 DOCUMENTATION (Start here)
│   ├── PROJECT_README.md              ← Overview
│   ├── MAIN_FILES_SUMMARY.md          ← File guide
│   ├── SYSTEM_CONNECTION.md           ← How it works
│   ├── ARCHITECTURE_DIAGRAMS.md       ← Visual design
│   ├── FRONTEND_SETUP.md              ← Frontend guide
│   ├── FRONTEND_ARCHITECTURE.md       ← Frontend patterns
│   ├── INDEX.md                       ← This file
│   └── docs/                          ← Original docs
│       ├── architecture.md
│       ├── user_flows.md
│       └── ml_logic.md
│
├── 🐍 BACKEND (Python/FastAPI)
│   ├── backend/app/main.py            # FastAPI entry point
│   ├── backend/app/routes/            # API endpoints (4 roles)
│   ├── backend/app/services/          # Business logic
│   ├── backend/app/models/            # Data models
│   └── backend/app/schemas/           # Validation
│
├── ⚛️ FRONTEND (React/JavaScript)
│   ├── frontend/src/App.jsx           # Router setup
│   ├── frontend/src/pages/            # Role dashboards
│   ├── frontend/src/api/              # Backend clients
│   ├── frontend/src/context/          # Auth state
│   ├── frontend/src/components/       # UI components
│   ├── frontend/vite.config.js        # Vite config
│   └── frontend/package.json          # Dependencies
│
├── 🤖 ML ENGINE
│   └── alis_core/                     # ML components
│       ├── lifecycle_model/
│       ├── anomaly_detection/
│       ├── risk_scoring/
│       └── forecasts/
│
├── 💾 DATA & LOGS
│   ├── data/                          # Data storage
│   │   ├── raw/                       # Raw CSVs
│   │   ├── processed/                 # Cleaned data
│   │   └── metadata/                  # Versioning
│   └── audit_logs/                    # Activity logs
│
├── 🚀 UTILITIES
│   ├── run_demo_server.py             # Demo HTTP server
│   ├── demo.html                      # Standalone demo
│   └── requirements.txt               # Python deps
│
└── 📋 .github/
    └── copilot-instructions.md        # AI agent guidelines
```

---

## ⚡ Quick Commands

### Start Everything (2 Terminal Windows)

**Window 1 - Backend:**
```bash
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

**Window 2 - Frontend (if Node.js installed):**
```bash
cd frontend
npm install
npm run dev
```

**OR Window 2 - Demo (no Node.js):**
```bash
.\.venv\Scripts\Activate.ps1
python run_demo_server.py
```

### Access Points
| Service | URL | Purpose |
|---------|-----|---------|
| Backend | http://localhost:8000 | REST API |
| API Docs | http://localhost:8000/docs | Interactive documentation |
| Frontend | http://localhost:5173 | React app (if Node.js) |
| Demo | http://localhost:5000/demo.html | No dependencies needed |

---

## 🔐 Test Credentials

Use these to login and test the system:

| Role | User ID | Portal |
|------|---------|--------|
| **CITIZEN** | CITIZEN_001 | Submit requests, view history |
| **OPERATOR** | OPERATOR_001 | Monitor workload, performance |
| **ADMIN** | ADMIN_001 | Analytics, forecasting, planning |

---

## 📊 System Features

### For Citizens
- ✅ Submit Aadhaar requests
- ✅ Track request status
- ✅ Download activity history
- ✅ View lifecycle timeline

### For Operators
- ✅ Monitor workload & tasks
- ✅ Track performance metrics
- ✅ View stress levels
- ✅ Manage requests

### For Admins
- ✅ Advanced analytics
- ✅ Demand forecasting
- ✅ Resource recommendations
- ✅ Lifecycle stress analysis
- ✅ Dataset management

### Technical Features
- ✅ RESTful API with FastAPI
- ✅ Role-based access control
- ✅ Audit logging (JSONL)
- ✅ ML-powered intelligence
- ✅ Real-time data processing
- ✅ React frontend with routing
- ✅ State management with Context API

---

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI 0.115+
- **Validation**: Pydantic 2.10+
- **Data Processing**: Pandas 2.2+
- **ML**: scikit-learn 1.4+
- **Server**: Uvicorn
- **Language**: Python 3.8+

### Frontend
- **Library**: React 18.2+
- **Routing**: React Router 6.28+
- **HTTP**: Axios 1.6+
- **Build Tool**: Vite 5.0+
- **Language**: JavaScript (ES6+)

### Infrastructure
- **Version Control**: Git/GitHub
- **Database**: File-based (ready for PostgreSQL)
- **Logging**: JSONL (append-only)
- **ML Engine**: scikit-learn, Pandas

---

## 🔄 Development Workflow

```
1. Read Documentation
   ├── PROJECT_README.md
   ├── SYSTEM_CONNECTION.md
   └── .github/copilot-instructions.md

2. Find the File
   └── Use: MAIN_FILES_SUMMARY.md

3. Make Changes
   ├── Backend: Modify service/route
   ├── Frontend: Modify component/page
   └── Test: Use API docs or demo

4. Verify
   ├── Check audit_logs.jsonl
   └── Test in browser/Swagger
```

---

## 🧪 Testing the System

### Test Backend Endpoints
1. Go to: http://localhost:8000/docs
2. Click any endpoint (e.g., `/citizen/request`)
3. Click "Try it out"
4. Fill parameters
5. Click "Execute"

### Test Full System
1. Go to: http://localhost:5173/login (or demo interface)
2. Login with test credentials
3. Use each dashboard
4. Check audit logs in `audit_logs/activity_logs.jsonl`

### Test with Demo
1. Go to: http://localhost:5000/demo.html
2. Click "Check Backend Status"
3. Test endpoints with forms
4. View JSON responses

---

## 🐛 Troubleshooting

### Backend won't start?
```bash
# Check Python version
python --version          # Should be 3.8+

# Ensure venv is activated
.\.venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Try running without reload
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

### Frontend won't load?
```bash
# Check Node.js version
node --version            # Should be 14+

# Reinstall dependencies
cd frontend
rm -r node_modules package-lock.json
npm install

# Try different port
npm run dev -- --port 5174
```

### API errors?
- ✅ Verify backend is running: http://localhost:8000
- ✅ Check endpoint path in `frontend/src/api/`
- ✅ Ensure CORS is enabled (it is by default)
- ✅ Check network tab in browser DevTools

### More issues?
→ See [PROJECT_README.md](PROJECT_README.md) Troubleshooting section

---

## 📞 System Status

| Component | Status | Location |
|-----------|--------|----------|
| Backend API | ✅ Ready | http://localhost:8000 |
| Frontend (React) | ✅ Ready | http://localhost:5173 |
| Demo Interface | ✅ Ready | http://localhost:5000 |
| API Docs | ✅ Ready | http://localhost:8000/docs |
| Audit Logging | ✅ Ready | `audit_logs/activity_logs.jsonl` |
| Database | ⏳ File-based | Ready for upgrade |

---

## 🚀 Next Steps

1. **Choose your starting point above** ⬆️
2. **Follow the Quick Commands** to start services
3. **Read the relevant documentation** for your task
4. **Use MAIN_FILES_SUMMARY.md** to find files
5. **Check .github/copilot-instructions.md** for best practices
6. **Test via API docs or demo interface**

---

## 📚 Learn More

- [Complete Project Overview](PROJECT_README.md)
- [System Architecture & Data Flow](SYSTEM_CONNECTION.md)
- [Visual Diagrams](ARCHITECTURE_DIAGRAMS.md)
- [Frontend Setup Guide](FRONTEND_SETUP.md)
- [Development Guidelines](FRONTEND_ARCHITECTURE.md)
- [AI Agent Instructions](.github/copilot-instructions.md)
- [File Location Guide](MAIN_FILES_SUMMARY.md)

---

## 💡 Tips

- **Use Swagger UI** (`/docs`) to explore and test API endpoints
- **Check audit logs** (`audit_logs.jsonl`) to verify all actions are logged
- **Use test credentials** provided above to test each role
- **Read copilot instructions** for development best practices
- **Keep browser DevTools open** to debug API calls

---

## 🎉 You're Ready!

Your ALIS system is fully functional and ready to explore. Start with the documentation that matches your interest, and happy coding!

**Questions?** Check the relevant documentation from the list above. Everything you need is documented! 📖

---

**Last Updated**: January 17, 2026
**System Status**: ✅ Fully Operational
**Documentation Status**: ✅ Complete
