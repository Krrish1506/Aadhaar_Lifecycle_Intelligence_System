import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const TestPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h1>🏛️ ALIS - Aadhaar Lifecycle Intelligence System</h1>
        <p>Governance-grade analytics platform for Aadhaar infrastructure & lifecycle management</p>
      </div>

      {user ? (
        <div style={{ background: "#e8f5e9", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
          <p><strong>Logged in as:</strong> {user.user_id} ({user.role})</p>
          <button onClick={handleLogout} style={{ marginRight: "10px" }}>Logout</button>
          {user.role === "CITIZEN" && (
            <button onClick={() => navigate("/citizen")}>Go to Citizen Dashboard</button>
          )}
          {user.role === "OPERATOR" && (
            <button onClick={() => navigate("/operator")}>Go to Operator Dashboard</button>
          )}
          {user.role === "ADMIN" && (
            <button onClick={() => navigate("/admin")}>Go to Admin Dashboard</button>
          )}
        </div>
      ) : (
        <div style={{ marginBottom: "40px" }}>
          <button 
            onClick={() => navigate("/login")}
            style={{
              padding: "15px 30px",
              fontSize: "18px",
              background: "#1976d2",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer"
            }}
          >
            Login to Continue
          </button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
        {/* Citizen Card */}
        <div style={{ background: "#f5f5f5", padding: "20px", borderRadius: "8px" }}>
          <h3>👤 Citizen Portal</h3>
          <p>Submit Aadhaar requests, view application status, download records</p>
          <button 
            onClick={() => navigate("/login")}
            style={{
              width: "100%",
              padding: "10px",
              background: "#4caf50",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Login as Citizen
          </button>
        </div>

        {/* Operator Card */}
        <div style={{ background: "#f5f5f5", padding: "20px", borderRadius: "8px" }}>
          <h3>👨‍💼 Operator Portal</h3>
          <p>Monitor workload, manage requests, track performance metrics</p>
          <button 
            onClick={() => navigate("/login")}
            style={{
              width: "100%",
              padding: "10px",
              background: "#ff9800",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Login as Operator
          </button>
        </div>

        {/* Admin Card */}
        <div style={{ background: "#f5f5f5", padding: "20px", borderRadius: "8px" }}>
          <h3>⚙️ Admin Portal</h3>
          <p>Analytics, forecasting, resource planning, infrastructure management</p>
          <button 
            onClick={() => navigate("/login")}
            style={{
              width: "100%",
              padding: "10px",
              background: "#f44336",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Login as Admin
          </button>
        </div>
      </div>

      {/* System Info */}
      <div style={{ marginTop: "40px", background: "#f0f4ff", padding: "20px", borderRadius: "8px" }}>
        <h3>📋 System Information</h3>
        <ul style={{ lineHeight: "1.8" }}>
          <li><strong>Backend API:</strong> http://localhost:8000</li>
          <li><strong>API Docs:</strong> http://localhost:8000/docs</li>
          <li><strong>Frontend:</strong> http://localhost:5173</li>
          <li><strong>Status:</strong> ✅ System Ready</li>
        </ul>
      </div>

      {/* Quick Test */}
      <div style={{ marginTop: "30px", background: "#fff3e0", padding: "20px", borderRadius: "8px" }}>
        <h3>🧪 Quick Test Credentials</h3>
        <p>To test the system quickly, use these credentials:</p>
        <table style={{ width: "100%", marginTop: "10px", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#fff", borderBottom: "2px solid #ddd" }}>
              <th style={{ padding: "10px", textAlign: "left" }}>Role</th>
              <th style={{ padding: "10px", textAlign: "left" }}>User ID</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Purpose</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid #ddd" }}>
              <td style={{ padding: "10px" }}>CITIZEN</td>
              <td style={{ padding: "10px" }}>CITIZEN_001</td>
              <td style={{ padding: "10px" }}>Submit requests, view history</td>
            </tr>
            <tr style={{ borderBottom: "1px solid #ddd" }}>
              <td style={{ padding: "10px" }}>OPERATOR</td>
              <td style={{ padding: "10px" }}>OPERATOR_001</td>
              <td style={{ padding: "10px" }}>Monitor workload & performance</td>
            </tr>
            <tr>
              <td style={{ padding: "10px" }}>ADMIN</td>
              <td style={{ padding: "10px" }}>ADMIN_001</td>
              <td style={{ padding: "10px" }}>Analytics & resource planning</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TestPage;
