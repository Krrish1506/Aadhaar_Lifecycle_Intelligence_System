#!/usr/bin/env python3
"""
ALIS Project Status & Quick Reference
Run this file to see project information
"""

def print_header():
    print("\n" + "="*70)
    print("🏛️  AADHAAR LIFECYCLE INTELLIGENCE SYSTEM (ALIS)")
    print("="*70 + "\n")

def print_status():
    print("📊 SYSTEM STATUS")
    print("-" * 70)
    print("✅ Backend API:              http://localhost:8000")
    print("✅ API Documentation:        http://localhost:8000/docs")
    print("✅ Frontend (Vite):          http://localhost:5173")
    print("✅ Demo Interface:           http://localhost:5000/demo.html")
    print("✅ Audit Logging:            audit_logs/activity_logs.jsonl")
    print()

def print_quick_start():
    print("🚀 QUICK START COMMANDS")
    print("-" * 70)
    print("\n1️⃣  START BACKEND (in PowerShell):")
    print("   .\\\.venv\\Scripts\\Activate.ps1")
    print("   python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000")
    print("\n2️⃣  START FRONTEND (in separate terminal):")
    print("   cd frontend")
    print("   npm install")
    print("   npm run dev")
    print("\n3️⃣  OR START DEMO (no Node.js needed):")
    print("   .\\.venv\\Scripts\\Activate.ps1")
    print("   python run_demo_server.py")
    print()

def print_test_credentials():
    print("🔐 TEST CREDENTIALS")
    print("-" * 70)
    print("┌─────────┬──────────────┬──────────────────────────────┐")
    print("│  Role   │   User ID    │       Portal Features        │")
    print("├─────────┼──────────────┼──────────────────────────────┤")
    print("│ CITIZEN │ CITIZEN_001  │ Submit requests, view status │")
    print("│OPERATOR │ OPERATOR_001 │ Monitor workload, performance│")
    print("│  ADMIN  │  ADMIN_001   │ Analytics, forecasting       │")
    print("└─────────┴──────────────┴──────────────────────────────┘")
    print()

def print_documentation():
    print("📚 DOCUMENTATION FILES")
    print("-" * 70)
    docs = [
        ("INDEX.md", "Start here - complete guide"),
        ("PROJECT_README.md", "Full project overview"),
        ("SYSTEM_CONNECTION.md", "How backend & frontend connect"),
        ("MAIN_FILES_SUMMARY.md", "File locations & quick reference"),
        ("ARCHITECTURE_DIAGRAMS.md", "Visual system design"),
        ("FRONTEND_SETUP.md", "Frontend installation guide"),
        ("FRONTEND_ARCHITECTURE.md", "Frontend components & patterns"),
        (".github/copilot-instructions.md", "Development guidelines"),
    ]
    for filename, description in docs:
        print(f"  📄 {filename:.<40} {description}")
    print()

def print_project_structure():
    print("📁 PROJECT STRUCTURE")
    print("-" * 70)
    structure = [
        ("backend/app/", "FastAPI REST API"),
        ("  - routes/", "4 role-based routers (public, citizen, operator, admin)"),
        ("  - services/", "Business logic (request_flow, activity_logger, etc.)"),
        ("  - models/", "Data models (RequestStatus, AadhaarUpdateRequest)"),
        ("frontend/src/", "React application"),
        ("  - pages/", "Dashboards (TestPage, LoginPage, CitizenDashboard, etc.)"),
        ("  - api/", "Backend API clients (citizenApi, operatorApi, adminApi)"),
        ("  - context/", "Auth state (AuthContext, ProtectedRoute)"),
        ("  - components/", "Reusable UI & charts"),
        ("alis_core/", "ML Intelligence Engine"),
        ("  - lifecycle_model/", "User lifecycle tracking"),
        ("  - anomaly_detection/", "Pattern analysis"),
        ("  - risk_scoring/", "Risk calculation"),
        ("  - forecasts/", "Demand prediction"),
        ("data/", "Data storage (raw, processed, metadata)"),
        ("audit_logs/", "Activity audit trail (JSONL format)"),
    ]
    for path, description in structure:
        print(f"  {path:.<30} {description}")
    print()

def print_main_files():
    print("🎯 MAIN FILES YOU'LL USE")
    print("-" * 70)
    files = [
        ("Backend Entry", "backend/app/main.py", "FastAPI app setup"),
        ("Routes", "backend/app/routes/*.py", "API endpoints by role"),
        ("Services", "backend/app/services/", "Business logic"),
        ("Frontend Router", "frontend/src/App.jsx", "Route setup"),
        ("Pages", "frontend/src/pages/", "Role dashboards"),
        ("API Clients", "frontend/src/api/", "Backend API calls"),
        ("Auth Context", "frontend/src/context/AuthContext.jsx", "Auth state"),
        ("Audit Trail", "audit_logs/activity_logs.jsonl", "All activities logged"),
    ]
    for category, path, purpose in files:
        print(f"  [{category:.<15}] {path:.<40} → {purpose}")
    print()

def print_workflow():
    print("🔄 TYPICAL DEVELOPMENT WORKFLOW")
    print("-" * 70)
    steps = [
        ("1", "Read: INDEX.md or PROJECT_README.md"),
        ("2", "Read: SYSTEM_CONNECTION.md (understand flow)"),
        ("3", "Find file in: MAIN_FILES_SUMMARY.md"),
        ("4", "Check: .github/copilot-instructions.md (best practices)"),
        ("5", "Modify backend service or route"),
        ("6", "Test via: http://localhost:8000/docs"),
        ("7", "Modify frontend component"),
        ("8", "Test via: http://localhost:5173 or demo"),
        ("9", "Verify audit log: audit_logs/activity_logs.jsonl"),
    ]
    for num, step in steps:
        print(f"  {num}. {step}")
    print()

def print_troubleshooting():
    print("🆘 QUICK TROUBLESHOOTING")
    print("-" * 70)
    issues = [
        ("Backend won't start", "Check: .venv activated, Python 3.8+, dependencies installed"),
        ("Frontend won't load", "Check: Node.js 14+, npm install run, port 5173 free"),
        ("API 404 errors", "Check: Endpoint path in frontend/src/api/"),
        ("CORS errors", "Check: Backend running on 127.0.0.1:8000, CORS enabled"),
        ("Can't login", "Check: AuthContext in frontend/src/context/"),
        ("No audit logs", "Check: ActivityLoggerService called in routes"),
    ]
    for issue, solution in issues:
        print(f"  ❌ {issue:.<30} → {solution}")
    print()

def print_features():
    print("✨ SYSTEM FEATURES")
    print("-" * 70)
    features = [
        ("Citizens", "Submit requests, track status, download history"),
        ("Operators", "Monitor workload, track performance, manage tasks"),
        ("Admins", "Analytics, forecasting, resource planning, uploads"),
        ("Technical", "REST API, RBAC, audit logging, ML integration"),
    ]
    for category, items in features:
        print(f"  👉 {category:.<12} {items}")
    print()

def print_tech_stack():
    print("🛠️  TECHNOLOGY STACK")
    print("-" * 70)
    print("  Backend:     FastAPI 0.115+, Pydantic 2.10+, Pandas 2.2+, scikit-learn")
    print("  Frontend:    React 18.2+, React Router 6.28+, Axios, Vite 5.0+")
    print("  Language:    Python 3.8+, JavaScript (ES6+)")
    print("  Data:        JSONL (audit), CSV (datasets), JSON (config)")
    print("  ML Engine:   scikit-learn, Pandas, NumPy")
    print()

def print_next_steps():
    print("👉 NEXT STEPS")
    print("-" * 70)
    print("  1. Start the backend with command from QUICK START above")
    print("  2. Open http://localhost:8000/docs to explore API")
    print("  3. Read INDEX.md or PROJECT_README.md for full overview")
    print("  4. Start frontend (need Node.js) or demo interface")
    print("  5. Login with test credentials from above")
    print("  6. Test each role dashboard")
    print("  7. Check audit_logs/activity_logs.jsonl for logged activities")
    print()

def main():
    print_header()
    print_status()
    print_quick_start()
    print_test_credentials()
    print_documentation()
    print_project_structure()
    print_main_files()
    print_workflow()
    print_troubleshooting()
    print_features()
    print_tech_stack()
    print_next_steps()
    print("=" * 70)
    print("🎉 Your ALIS system is ready! Happy coding!")
    print("=" * 70 + "\n")

if __name__ == "__main__":
    main()
