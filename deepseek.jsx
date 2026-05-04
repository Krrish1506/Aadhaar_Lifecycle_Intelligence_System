import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

// ==================== REUSABLE COMPONENTS ====================

const DashboardCard = ({ title, value, subtitle, icon, trend, onClick }) => {
  return (
    <div 
      className="dashboard-card" 
      onClick={onClick}
      style={{
        background: '#fff',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        padding: '20px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
      }}
      onMouseEnter={(e) => onClick && (e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)')}
      onMouseLeave={(e) => onClick && (e.currentTarget.style.boxShadow = 'none')}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '14px' }}>{title}</p>
          <h3 style={{ margin: '0 0 4px 0', color: '#1a237e', fontSize: '28px' }}>{value}</h3>
          {subtitle && <p style={{ margin: '0', color: '#666', fontSize: '12px' }}>{subtitle}</p>}
          {trend && (
            <span style={{
              color: trend > 0 ? '#2e7d32' : '#d32f2f',
              fontSize: '12px',
              fontWeight: '500'
            }}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
        </div>
        {icon && (
          <div style={{
            background: '#e8eaf6',
            borderRadius: '50%',
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

const AnalyticsChart = ({ title, type = 'line' }) => {
  const chartStyles = {
    line: { background: 'linear-gradient(180deg, #e8eaf6 0%, #c5cae9 100%)' },
    bar: { background: 'linear-gradient(180deg, #e3f2fd 0%, #bbdefb 100%)' },
    pie: { background: 'linear-gradient(180deg, #f3e5f5 0%, #e1bee7 100%)' }
  };

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e0e0e0',
      borderRadius: '8px',
      padding: '20px',
      marginBottom: '20px'
    }}>
      <h4 style={{ margin: '0 0 20px 0', color: '#333' }}>{title}</h4>
      <div style={{
        ...chartStyles[type],
        height: '300px',
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#555'
      }}>
        {type.charAt(0).toUpperCase() + type.slice(1)} Chart - {title}
      </div>
    </div>
  );
};

const Navbar = ({ userRole, userName, onLogout }) => {
  const navItems = {
    Citizen: [
      { name: 'Dashboard', path: '/citizen' },
      { name: 'My Profile', path: '/profile' },
      { name: 'Documents', path: '/documents' }
    ],
    Operator: [
      { name: 'Dashboard', path: '/operator' },
      { name: 'Applications', path: '/applications' },
      { name: 'Verification', path: '/verification' }
    ],
    Admin: [
      { name: 'Dashboard', path: '/admin' },
      { name: 'Management', path: '/management' },
      { name: 'Reports', path: '/reports' },
      { name: 'System', path: '/system' }
    ]
  };

  const currentItems = navItems[userRole] || [];

  return (
    <nav style={{
      background: '#1a237e',
      color: '#fff',
      padding: '0 24px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            background: '#fff',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#1a237e',
            fontWeight: 'bold'
          }}>
            ALIS
          </div>
          <h2 style={{ margin: 0, fontSize: '18px' }}>Aadhaar Lifecycle Intelligence System</h2>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          {currentItems.map(item => (
            <a key={item.name} href={item.path} style={{
              color: '#fff',
              textDecoration: 'none',
              padding: '8px 12px',
              borderRadius: '4px',
              transition: 'background 0.3s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              {item.name}
            </a>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <span>Welcome, {userName}</span>
        <span style={{
          background: 'rgba(255, 255, 255, 0.1)',
          padding: '4px 12px',
          borderRadius: '12px',
          fontSize: '12px'
        }}>
          {userRole}
        </span>
        <button onClick={onLogout} style={{
          background: 'transparent',
          border: '1px solid #fff',
          color: '#fff',
          padding: '6px 16px',
          borderRadius: '4px',
          cursor: 'pointer'
        }}>
          Logout
        </button>
      </div>
    </nav>
  );
};

const Sidebar = ({ items }) => {
  return (
    <aside style={{
      width: '250px',
      background: '#f5f5f5',
      borderRight: '1px solid #e0e0e0',
      padding: '20px 0'
    }}>
      {items.map((item, index) => (
        <a key={index} href={item.path} style={{
          display: 'block',
          padding: '12px 24px',
          color: '#333',
          textDecoration: 'none',
          borderLeft: '4px solid transparent',
          transition: 'all 0.3s'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#e8eaf6';
          e.currentTarget.style.borderLeftColor = '#1a237e';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.borderLeftColor = 'transparent';
        }}
        >
          {item.name}
        </a>
      ))}
    </aside>
  );
};

// ==================== PAGE COMPONENTS ====================

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <header style={{
        background: '#fff',
        padding: '20px 40px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: '#1a237e',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '18px'
            }}>
              ALIS
            </div>
            <h1 style={{ margin: 0, color: '#1a237e' }}>Aadhaar Lifecycle Intelligence System</h1>
          </div>
          <button onClick={() => navigate('/login')} style={{
            background: '#1a237e',
            color: '#fff',
            border: 'none',
            padding: '10px 24px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '500'
          }}>
            Sign In
          </button>
        </div>
      </header>

      <main style={{ flex: 1, padding: '60px 40px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '36px', color: '#333', marginBottom: '20px' }}>
            Secure Aadhaar Lifecycle Management
          </h2>
          <p style={{ fontSize: '18px', color: '#666', maxWidth: '800px', margin: '0 auto' }}>
            Advanced analytics and intelligence platform for comprehensive Aadhaar lifecycle tracking, 
            verification, and management with government-grade security.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '30px',
          marginBottom: '60px'
        }}>
          {[
            { title: 'Citizen Portal', desc: 'Access your Aadhaar information and services' },
            { title: 'Operator Console', desc: 'Streamlined application processing and verification' },
            { title: 'Admin Analytics', desc: 'Comprehensive system insights and management' }
          ].map((item, index) => (
            <div key={index} style={{
              background: '#fff',
              padding: '30px',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              textAlign: 'center'
            }}>
              <h3 style={{ color: '#1a237e', marginBottom: '15px' }}>{item.title}</h3>
              <p style={{ color: '#666' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer style={{
        background: '#1a237e',
        color: '#fff',
        padding: '20px 40px',
        textAlign: 'center'
      }}>
        <p style={{ margin: 0, fontSize: '14px' }}>
          © 2024 Aadhaar Lifecycle Intelligence System. Government of India.
        </p>
      </footer>
    </div>
  );
};

const LoginPage = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState('Citizen');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    
    if (!userId.trim()) {
      setError('Please enter User ID');
      return;
    }

    // Simulate login based on role
    switch(role) {
      case 'Citizen':
        navigate('/citizen');
        break;
      case 'Operator':
        navigate('/operator');
        break;
      case 'Admin':
        navigate('/admin');
        break;
      default:
        setError('Invalid role selected');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
      padding: '20px'
    }}>
      <div style={{
        background: '#fff',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{
            width: '60px',
            height: '60px',
            background: '#1a237e',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '20px',
            margin: '0 auto 20px'
          }}>
            ALIS
          </div>
          <h2 style={{ margin: '0 0 10px 0', color: '#333' }}>ALIS Portal</h2>
          <p style={{ color: '#666', fontSize: '14px' }}>Aadhaar Lifecycle Intelligence System</p>
        </div>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#333',
              fontWeight: '500'
            }}>
              User ID
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px',
                boxSizing: 'border-box'
              }}
              placeholder="Enter your user ID"
            />
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#333',
              fontWeight: '500'
            }}>
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px',
                background: '#fff',
                boxSizing: 'border-box'
              }}
            >
              <option value="Citizen">Citizen</option>
              <option value="Operator">Operator</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          {error && (
            <div style={{
              background: '#ffebee',
              color: '#c62828',
              padding: '12px',
              borderRadius: '4px',
              marginBottom: '20px',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            style={{
              width: '100%',
              background: '#1a237e',
              color: '#fff',
              border: 'none',
              padding: '14px',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#283593'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#1a237e'}
          >
            Sign In
          </button>
        </form>

        <div style={{ marginTop: '30px', textAlign: 'center' }}>
          <p style={{ color: '#666', fontSize: '12px' }}>
            This is a secure government portal. Unauthorized access is prohibited.
          </p>
        </div>
      </div>
    </div>
  );
};

const CitizenDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar 
        userRole="Citizen" 
        userName="John Doe" 
        onLogout={handleLogout}
      />
      
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar items={[
          { name: 'Dashboard', path: '/citizen' },
          { name: 'Profile', path: '/profile' },
          { name: 'Documents', path: '/documents' },
          { name: 'Update Requests', path: '/updates' },
          { name: 'History', path: '/history' },
          { name: 'Settings', path: '/settings' }
        ]} />
        
        <main style={{ flex: 1, padding: '30px', background: '#fafafa' }}>
          <h1 style={{ margin: '0 0 30px 0', color: '#333' }}>Citizen Dashboard</h1>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            <DashboardCard 
              title="Aadhaar Status" 
              value="Active" 
              subtitle="Valid until 2030"
              icon="✓"
            />
            <DashboardCard 
              title="Last Update" 
              value="45 days ago" 
              subtitle="Address Update"
              trend={0}
            />
            <DashboardCard 
              title="Linked Services" 
              value="8" 
              subtitle="Bank, PAN, Mobile"
            />
            <DashboardCard 
              title="Pending Actions" 
              value="2" 
              subtitle="Requires attention"
              trend={100}
            />
          </div>

          <AnalyticsChart title="Aadhaar Usage Timeline" type="line" />
          <AnalyticsChart title="Service Link Distribution" type="pie" />
        </main>
      </div>
    </div>
  );
};

const OperatorDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar 
        userRole="Operator" 
        userName="Operator 001" 
        onLogout={handleLogout}
      />
      
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar items={[
          { name: 'Dashboard', path: '/operator' },
          { name: 'Pending Applications', path: '/pending' },
          { name: 'Verification Queue', path: '/verification' },
          { name: 'Processed Today', path: '/processed' },
          { name: 'Reports', path: '/reports' },
          { name: 'Tools', path: '/tools' }
        ]} />
        
        <main style={{ flex: 1, padding: '30px', background: '#fafafa' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <h1 style={{ margin: 0, color: '#333' }}>Operator Dashboard</h1>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button style={{
                background: '#1a237e',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}>
                New Verification
              </button>
              <button style={{
                background: '#fff',
                color: '#1a237e',
                border: '1px solid #1a237e',
                padding: '10px 20px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}>
                Bulk Process
              </button>
            </div>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            <DashboardCard 
              title="Pending Applications" 
              value="1,247" 
              subtitle="Awaiting processing"
              trend={12}
            />
            <DashboardCard 
              title="Processed Today" 
              value="342" 
              subtitle="Last 24 hours"
              trend={8}
            />
            <DashboardCard 
              title="Avg. Processing Time" 
              value="8.2 min" 
              subtitle="Per application"
              trend={-5}
            />
            <DashboardCard 
              title="Success Rate" 
              value="98.7%" 
              subtitle="Last 7 days"
              trend={0.5}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
            <AnalyticsChart title="Applications by Type" type="bar" />
            <AnalyticsChart title="Processing Time Trend" type="line" />
          </div>

          <div style={{
            background: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            padding: '20px'
          }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>Recent Activities</h3>
            <div style={{ color: '#666' }}>
              <p>• Application #AAD2024000123 - Verified successfully</p>
              <p>• Application #AAD2024000124 - Rejected: Document mismatch</p>
              <p>• Application #AAD2024000125 - Pending biometric verification</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleLogout = () => {
    navigate('/login');
  };

  const handleUpload = () => {
    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
      }
    }, 200);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar 
        userRole="Admin" 
        userName="Administrator" 
        onLogout={handleLogout}
      />
      
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar items={[
          { name: 'Dashboard', path: '/admin' },
          { name: 'User Management', path: '/users' },
          { name: 'System Logs', path: '/logs' },
          { name: 'Data Upload', path: '/upload' },
          { name: 'Analytics', path: '/analytics' },
          { name: 'Settings', path: '/settings' },
          { name: 'Audit Trail', path: '/audit' }
        ]} />
        
        <main style={{ flex: 1, padding: '30px', background: '#fafafa' }}>
          <h1 style={{ margin: '0 0 30px 0', color: '#333' }}>Admin Dashboard</h1>
          
          {/* Upload Section */}
          <div style={{
            background: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '30px'
          }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>Batch Data Upload</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
              <div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#333' }}>
                    Select Data File
                  </label>
                  <input 
                    type="file" 
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px dashed #ddd',
                      borderRadius: '4px'
                    }}
                  />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#333' }}>
                    Data Type
                  </label>
                  <select style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}>
                    <option>Citizen Updates</option>
                    <option>Operator Logs</option>
                    <option>System Metrics</option>
                    <option>Audit Data</option>
                  </select>
                </div>
                <button 
                  onClick={handleUpload}
                  style={{
                    background: '#1a237e',
                    color: '#fff',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Start Upload
                </button>
              </div>
              <div>
                <h4 style={{ margin: '0 0 15px 0', color: '#333' }}>Upload Progress</h4>
                <div style={{
                  background: '#e0e0e0',
                  borderRadius: '4px',
                  height: '20px',
                  marginBottom: '10px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    background: '#1a237e',
                    height: '100%',
                    width: `${uploadProgress}%`,
                    transition: 'width 0.3s'
                  }}></div>
                </div>
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                  {uploadProgress}% complete
                </p>
              </div>
            </div>
          </div>

          {/* Analytics Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            <DashboardCard 
              title="Total Users" 
              value="4.2M" 
              subtitle="Active citizens"
              trend={2.3}
            />
            <DashboardCard 
              title="System Health" 
              value="99.9%" 
              subtitle="Uptime"
              trend={0.1}
            />
            <DashboardCard 
              title="Daily Transactions" 
              value="85.4K" 
              subtitle="24-hour volume"
              trend={4.7}
            />
            <DashboardCard 
              title="Security Score" 
              value="98.5" 
              subtitle="Threat level: Low"
              trend={1.2}
            />
          </div>

          {/* Analytics Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <AnalyticsChart title="System Performance Metrics" type="line" />
            <AnalyticsChart title="User Activity Distribution" type="bar" />
            <AnalyticsChart title="Regional Adoption Rates" type="bar" />
            <AnalyticsChart title="Error Rate Analysis" type="line" />
          </div>

          {/* System Status */}
          <div style={{
            background: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            padding: '20px',
            marginTop: '30px'
          }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>System Status</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
              <div>
                <p style={{ margin: '0 0 5px 0', color: '#666' }}>Database</p>
                <span style={{ color: '#2e7d32', fontWeight: '500' }}>● Online</span>
              </div>
              <div>
                <p style={{ margin: '0 0 5px 0', color: '#666' }}>API Gateway</p>
                <span style={{ color: '#2e7d32', fontWeight: '500' }}>● Online</span>
              </div>
              <div>
                <p style={{ margin: '0 0 5px 0', color: '#666' }}>Authentication</p>
                <span style={{ color: '#2e7d32', fontWeight: '500' }}>● Online</span>
              </div>
              <div>
                <p style={{ margin: '0 0 5px 0', color: '#666' }}>Backup System</p>
                <span style={{ color: '#2e7d32', fontWeight: '500' }}>● Active</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

// ==================== MAIN APP COMPONENT ====================

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/citizen" element={<CitizenDashboard />} />
        <Route path="/operator" element={<OperatorDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
};

export default App;