# Frontend Setup Guide

## Quick Start

### Prerequisites
- Node.js 18+ ([Download](https://nodejs.org/))
- Backend running on http://localhost:8000

### Installation & Running

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server (runs on http://localhost:5173)
npm run dev
```

## Project Structure

```
frontend/
├── src/
│   ├── pages/           # Role-based dashboards
│   │   ├── LoginPage.jsx           # Central authentication
│   │   ├── LandingPage.jsx         # Welcome page
│   │   ├── CitizenDashboard.jsx    # Citizen portal
│   │   ├── OperatorDashboard.jsx   # Operator portal
│   │   └── AdminDashboard.jsx      # Admin analytics
│   ├── api/             # Backend API calls
│   │   ├── citizenApi.js      # Citizen endpoints
│   │   ├── operatorApi.js     # Operator endpoints
│   │   └── adminApi.js        # Admin analytics
│   ├── context/         # Global state
│   │   └── AuthContext.jsx    # Authentication & role management
│   ├── routes/          # Route protection
│   │   └── ProtectedRoute.jsx # Role-based access control
│   ├── components/      # Reusable UI
│   │   ├── charts/      # Chart components
│   │   └── common/      # Common UI components
│   ├── App.jsx          # Main app with routing
│   ├── main.jsx         # Entry point with providers
│   └── index.css        # Global styles
├── vite.config.js       # Vite configuration with backend proxy
├── package.json         # Dependencies
└── index.html           # HTML template
```

## API Configuration

Backend is configured to run on **http://127.0.0.1:8000**

All API calls go through this base URL (see `frontend/src/api/*.js`):

```javascript
const BASE_URL = "http://127.0.0.1:8000";
```

### Endpoints Available

**Public:**
- `GET /` - Health check

**Citizen:**
- `POST /citizen/request` - Submit Aadhaar request
- `GET /citizen/history/download` - Download citizen history
- `GET /citizen/requests` - Get citizen requests
- `GET /citizen/lifecycle-timeline` - Lifecycle data

**Operator:**
- `GET /operator/workload` - Operator workload
- `GET /operator/performance` - Operator performance

**Admin:**
- `GET /admin/district-intelligence` - District analytics
- `GET /admin/lifecycle-intelligence` - Lifecycle metrics
- `GET /admin/lifecycle-stress-index` - Stress index
- `GET /admin/resource-recommendation` - Resource planning
- `POST /admin/upload-dataset` - Upload datasets

## Authentication Flow

1. User lands on `/login`
2. Enters User ID and selects role (CITIZEN, OPERATOR, ADMIN)
3. AuthContext stores role in localStorage
4. User redirected to role-specific dashboard
5. All subsequent API calls can access user context via `useAuth()` hook

## Development

### Running Locally

Terminal 1 - Backend (from project root):
```bash
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Terminal 2 - Frontend (from project root):
```bash
cd frontend
npm install
npm run dev
```

### Key Hooks

```javascript
import { useAuth } from "../context/AuthContext";

const { user, login, logout } = useAuth();
// user = { user_id: "...", role: "CITIZEN|OPERATOR|ADMIN" }
```

### Making API Calls

```javascript
import { fetchCitizenRequests } from "../api/citizenApi";

const [data, setData] = useState([]);
useEffect(() => {
  fetchCitizenRequests(user.user_id).then(setData);
}, []);
```

## Troubleshooting

### "Cannot find module" errors
```bash
npm install
```

### Port 5173 already in use
```bash
npm run dev -- --port 5174
```

### Backend connection fails
- Ensure backend is running on http://127.0.0.1:8000
- Check `frontend/src/api/*.js` BASE_URL matches backend URL

### CORS errors
- Backend already has CORS enabled in main.py
- If issues persist, add to `frontend/vite.config.js`:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api/, '')
  }
}
```

## Build for Production

```bash
npm run build
npm run preview
```

Output will be in `frontend/dist/`
