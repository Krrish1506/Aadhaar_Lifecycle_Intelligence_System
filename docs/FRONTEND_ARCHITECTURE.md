# Frontend Architecture & Components

## Entry Point Flow

```
index.html
    ↓
main.jsx (React entry + providers)
    ↓
App.jsx (Router + Routes)
    ↓
AuthContext (Auth provider)
    ↓
Role-based Dashboard
```

## Main Components

### Pages (Role-Specific Dashboards)

#### TestPage.jsx
- **Route**: `/`
- **Access**: Public
- **Purpose**: Home page with role selection
- **Shows**: System info, quick test credentials

#### LoginPage.jsx
- **Route**: `/login`
- **Access**: Public
- **Purpose**: Authentication entry point
- **Process**: 
  1. Enter User ID
  2. Select Role
  3. Store in localStorage via AuthContext
  4. Redirect to dashboard

#### CitizenDashboard.jsx
- **Route**: `/citizen` (protected)
- **Access**: CITIZEN role only
- **Purpose**: Citizen portal
- **Features**:
  - Submit Aadhaar requests
  - View request history
  - Track status
  - Download records

#### OperatorDashboard.jsx
- **Route**: `/operator` (protected)
- **Access**: OPERATOR role only
- **Purpose**: Operator workload portal
- **Features**:
  - Workload overview
  - Performance metrics
  - Stress levels
  - Task management

#### AdminDashboard.jsx
- **Route**: `/admin` (protected)
- **Access**: ADMIN role only
- **Purpose**: Analytics & governance
- **Features**:
  - Lifecycle intelligence
  - Resource recommendations
  - Demand forecasting
  - Dataset uploads

### Context (Global State)

#### AuthContext.jsx
```javascript
// Provides:
{
  user: { user_id: "...", role: "CITIZEN|OPERATOR|ADMIN" },
  login: (user) => {},
  logout: () => {}
}

// Usage:
const { user, login, logout } = useAuth();
```

### Routes (Route Protection)

#### ProtectedRoute.jsx
```javascript
// Checks authentication + role before rendering
<ProtectedRoute allowedRoles={["CITIZEN", "OPERATOR"]}>
  <MyComponent />
</ProtectedRoute>
```

### API Clients

#### citizenApi.js
```javascript
const BASE_URL = "http://127.0.0.1:8000";

// Available functions:
- fetchCitizenRequests(citizenId)
- fetchCitizenLifecycleTimeline(citizenId)
- downloadCitizenHistory(citizenId)
```

#### operatorApi.js
```javascript
const BASE_URL = "http://127.0.0.1:8000";

// Available functions:
- fetchOperatorWorkload(state, district)
- fetchOperatorPerformance(operatorId, state, district)
```

#### adminApi.js
```javascript
const BASE_URL = "http://127.0.0.1:8000";

// Available functions:
- fetchDemandForecast(state, district)
- fetchResourceRecommendation(state, district)
- fetchLSI(state, district)
```

### Components (Reusable UI)

#### Common Components (frontend/src/components/common/)
- **StatCard.jsx**: Display metric cards
- **Loader.jsx**: Loading spinner
- **ErrorAlert.jsx**: Error messages

#### Chart Components (frontend/src/components/charts/)
- **CitizenLifecycleTimelineChart.jsx**: Timeline visualization
- **OperatorWorkloadChart.jsx**: Workload trends
- **ResourceRecommendationChart.jsx**: Resource planning charts

## Data Flow Example: Citizen Request Submission

```
1. User fills form in CitizenDashboard
   ↓
2. handleSubmitRequest() calls citizenApi.submitRequest()
   ↓
3. axios POST to http://localhost:8000/citizen/request
   ↓
4. Backend RequestFlowService processes request
   ↓
5. ActivityLoggerService logs event
   ↓
6. Response returned to frontend
   ↓
7. UI updated with new request
   ↓
8. Success notification shown
```

## Key Patterns

### API Calls
```javascript
import { fetchCitizenRequests } from "../api/citizenApi";

const [data, setData] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  fetchCitizenRequests(user.user_id)
    .then(setData)
    .catch(err => console.error(err))
    .finally(() => setLoading(false));
}, [user.user_id]);
```

### Auth Usage
```javascript
import { useAuth } from "../context/AuthContext";

const { user, login, logout } = useAuth();

// Check if authenticated
if (!user) {
  return <Navigate to="/login" />;
}

// Get user context
console.log(user.user_id, user.role);
```

### Form Handling
```javascript
const [formData, setFormData] = useState({
  citizen_id: "",
  request_type: "UPDATE"
});

const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData(prev => ({
    ...prev,
    [name]: value
  }));
};

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await submitRequest(formData);
    // Handle success
  } catch (error) {
    // Handle error
  }
};
```

## Styling

### Global Styles
- **index.css**: CSS variables and base styles
- Variables:
  - `--primary-color`: #1976d2
  - `--secondary-color`: #dc004e
  - `--background-color`: #f5f5f5
  - `--text-color`: #333
  - `--border-color`: #ddd

### Inline Styles
Most components use inline styles for simplicity. Can be migrated to CSS modules later.

## Build Configuration

### vite.config.js
- Port: 5173
- API Proxy: `/api` → `http://localhost:8000`
- HMR: Enabled for fast refresh

### package.json Scripts
```json
{
  "dev": "vite",           // Start dev server
  "build": "vite build",   // Production build
  "preview": "vite preview" // Preview build
}
```

## Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Module not found | Run `npm install` |
| API 404 errors | Check endpoint in `api/*.js` |
| CORS errors | Ensure backend running on 127.0.0.1:8000 |
| State not updating | Use `useState` setter correctly |
| Routes not working | Check route protection in `ProtectedRoute` |

## Next Steps for Development

1. **Add more chart components** in `frontend/src/components/charts/`
2. **Implement real backend endpoints** that are currently mocked
3. **Add form validation** for all inputs
4. **Implement error boundaries** for crash handling
5. **Add loading skeletons** for better UX
6. **CSS modules** instead of inline styles
7. **Environment variables** for backend URL
8. **Unit tests** with Jest & React Testing Library
