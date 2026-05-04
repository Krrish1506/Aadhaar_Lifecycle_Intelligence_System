import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import PageHeader from '../components/common/PageHeader';
import { citizenApi } from '../api/citizenApi';
import { approvalApi } from '../api/approvalApi';
import { downloadAsPdf } from '../utils/downloadAsPdf';

const CitizenDashboard = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const [requests, setRequests] = useState([
    {
      id: 1,
      type: 'Address Update',
      reference: 'REQ20250315001',
      status: 'Approved',
      date: '2025-03-10',
      remarks: 'Update completed successfully'
    },
    {
      id: 2,
      type: 'Biometric Update',
      reference: 'REQ20250315002',
      status: 'Pending',
      date: '2025-03-12',
      remarks: 'Awaiting verification'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState({
    aadhaarNumber: 'XXXX XXXX 7890',
    status: 'Active',
    lastUpdated: '2025-02-15',
    enrollmentDate: '2015-03-15',
    linkedServices: 8
  });
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestType, setRequestType] = useState('');
  const [requirements, setRequirements] = useState('');
  const [approvalRequests, setApprovalRequests] = useState([]);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [loadingApprovals, setLoadingApprovals] = useState(false);
  const [timelineEvents, setTimelineEvents] = useState([
    { date: '2015-03-15', event: 'Initial Enrollment', status: 'Completed', location: 'Delhi Center', icon: '🎯' },
    { date: '2018-07-22', event: 'Biometric Update', status: 'Completed', location: 'Mobile Unit', icon: '📱' },
    { date: '2022-01-10', event: 'Address Change', status: 'Completed', location: 'Online Portal', icon: '🏠' },
    { date: '2024-02-15', event: 'Mobile Number Update', status: 'In Progress', location: 'Citizen Service Center', icon: '📞' },
    { date: '2025-03-10', event: 'Document Verification', status: 'Pending', location: 'Digital Portal', icon: '📄' }
  ]);
  const [showQuickActionModal, setShowQuickActionModal] = useState(false);
  const [selectedQuickAction, setSelectedQuickAction] = useState(null);
  const [quickActionDetails, setQuickActionDetails] = useState('');
  const [newEnrollmentData, setNewEnrollmentData] = useState(null);
  const [enrollmentLoginId, setEnrollmentLoginId] = useState(localStorage.getItem('enrollment_login_id') || null);

  const quickActions = [
    {
      title: 'Update Address',
      type: 'address_update',
      icon: '🏠',
      color: 'from-blue-500 to-cyan-500',
      description: 'Change your residential address'
    },
    {
      title: 'Update Biometrics',
      type: 'biometric_update',
      icon: '📱',
      color: 'from-green-500 to-emerald-500',
      description: 'Update fingerprint/iris data'
    },
    {
      title: 'Download e-Aadhaar',
      type: 'download_e_aadhaar',
      icon: '📥',
      color: 'from-purple-500 to-pink-500',
      description: 'Get digital Aadhaar copy'
    },
    {
      title: 'Check Status',
      type: 'check_status',
      icon: '📊',
      color: 'from-amber-500 to-orange-500',
      description: 'Track request status'
    }
  ];

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => setLoading(false), 1000);
    
    // Load approval requests
    loadApprovalData();
    
    // Refresh approval data every 5 seconds
    const interval = setInterval(loadApprovalData, 5000);
    
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  const loadApprovalData = async () => {
    try {
      setLoadingApprovals(true);
      const citizenId = localStorage.getItem('user_id') || 'citizen_001';
      const data = await approvalApi.citizen_getPendingApprovals(citizenId);
      setApprovalRequests(data.pending || []);
      
      const approved = data.approved || [];
      setApprovedRequests(approved);
      
      // Add approved requests to lifecycle journey
      if (approved.length > 0) {
        setTimelineEvents(prev => {
          const newEvents = [...prev];
          approved.forEach(req => {
            const timestamp = new Date(req.timestamp);
            const dateStr = timestamp.toISOString().split('T')[0];
            const requestTypeMap = {
              'Address': 'Address Change',
              'Phone': 'Phone Number Update',
              'Email': 'Email Update',
              'Biometric': 'Biometric Update',
              'Name': 'Name Change'
            };
            
            // Check if event already exists
            const exists = newEvents.some(e => e.date === dateStr && e.status === 'Completed');
            if (!exists) {
              newEvents.unshift({
                date: dateStr,
                event: `${requestTypeMap[req.requirements?.split(' ')[0]] || 'Aadhaar Update'} - Approved`,
                status: 'Completed',
                location: 'Approval Portal',
                icon: '✅'
              });
            }
          });
          return newEvents;
        });
      }
    } catch (error) {
      console.error('Error loading approval data:', error);
    } finally {
      setLoadingApprovals(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleRequestChanges = async () => {
    if (!requestType || !requirements.trim()) {
      alert('Please select a type and enter requirements');
      return;
    }
    
    try {
      setLoading(true);
      const citizenId = localStorage.getItem('user_id') || 'citizen_001';
      const requestId = `REQ${Date.now()}`;
      
      await approvalApi.citizen_requestChanges(citizenId, requestId, requirements);
      alert('Change request submitted successfully!');
      setShowRequestModal(false);
      setRequestType('');
      setRequirements('');
      loadApprovalData();
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadHistory = async () => {
    try {
      const citizenId = localStorage.getItem('user_id') || 'citizen_001';

      // Fetch audit trail from backend
      const auditData = await approvalApi.citizen_downloadAuditTrail(citizenId);
      const trail = auditData.audit_trail || [];
      const summary = auditData.summary || {};

      // Build rows: combine backend audit trail + local timeline events
      const backendRows = trail.map((entry, i) => [
        i + 1,
        entry.request_id || entry.entity_id || '—',
        entry.action || entry.type || '—',
        entry.status || '—',
        entry.timestamp ? new Date(entry.timestamp).toLocaleString('en-IN') : '—',
        entry.details ? JSON.stringify(entry.details).substring(0, 80) : '—',
      ]);

      // Fallback to timeline events if audit trail is empty
      const timelineRows = timelineEvents.map((ev, i) => [
        backendRows.length + i + 1,
        ev.id || '—',
        ev.type || ev.title || '—',
        ev.status || '—',
        ev.date || '—',
        ev.description || '—',
      ]);

      const allRows = backendRows.length ? backendRows : timelineRows;

      downloadAsPdf({
        title: 'Citizen Aadhaar History & Audit',
        subtitle: `Complete lifecycle record for Citizen ID: ${citizenId}`,
        role: 'Citizen',
        accentColor: '#6366f1',
        summary: {
          'Citizen ID': citizenId,
          'Total Records': allRows.length,
          'Approved': summary.approved || trail.filter(e => e.status === 'APPROVED').length,
          'Pending': summary.pending || trail.filter(e => e.status === 'PENDING').length,
          'Rejected': summary.rejected || trail.filter(e => e.status === 'REJECTED').length,
          'Report Date': new Date().toLocaleDateString('en-IN'),
        },
        columns: ['#', 'Request ID', 'Action / Type', 'Status', 'Date & Time', 'Details'],
        rows: allRows,
      });
    } catch (error) {
      console.error('Error downloading history:', error);
      alert('Failed to download history. Please try again.');
    }
  };

  const handleNewRequest = (requestType) => {
    // Show quick action modal instead of directly creating request
    const action = quickActions.find(a => a.type === requestType);
    if (action) {
      setSelectedQuickAction(action);
      setShowQuickActionModal(true);
    }
  };

  const handleQuickActionSubmit = async () => {
    if (!quickActionDetails.trim()) {
      alert('Please describe what changes you want to make');
      return;
    }
    
    try {
      setLoading(true);
      const citizenId = localStorage.getItem('user_id') || 'citizen_001';
      const requestId = `REQ${Date.now()}`;
      
      // Map action type to readable format
      const actionTypeMap = {
        'address_update': 'Address Update',
        'biometric_update': 'Biometric Update',
        'download_e_aadhaar': 'e-Aadhaar Download',
        'check_status': 'Status Check'
      };
      
      const requirements = `${actionTypeMap[selectedQuickAction.type]}: ${quickActionDetails}`;
      
      await approvalApi.citizen_requestChanges(citizenId, requestId, requirements);
      
      // Add to requests
      const newRequest = {
        id: requests.length + 1,
        type: selectedQuickAction.title,
        reference: requestId,
        status: 'Pending',
        date: new Date().toISOString().split('T')[0],
        remarks: quickActionDetails
      };
      setRequests(prev => [newRequest, ...prev]);
      
      alert('Request submitted successfully! Forwarding to operator...');
      setShowQuickActionModal(false);
      setSelectedQuickAction(null);
      setQuickActionDetails('');
      loadApprovalData();
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-indigo-50 dark:from-gray-900 dark:via-cyan-900/20 dark:to-indigo-900/20 transition-all duration-700">
      {/* Quick Action Modal */}
      {showQuickActionModal && selectedQuickAction && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`${isDarkMode ? 'dark' : ''} bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl`}>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              {selectedQuickAction.title}
            </h3>
            
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border-l-4 border-blue-500">
              <p className="text-gray-700 dark:text-gray-300">
                <strong>What changes do you want to make?</strong>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {selectedQuickAction.description}
              </p>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Please describe your request
              </label>
              <textarea
                value={quickActionDetails}
                onChange={(e) => setQuickActionDetails(e.target.value)}
                placeholder="Describe the changes you want to make in detail..."
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-indigo-500 transition h-32"
              />
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={handleQuickActionSubmit}
                disabled={loading}
                className="flex-1 btn-grad py-3 rounded-xl font-semibold disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
              <button
                onClick={() => {
                  setShowQuickActionModal(false);
                  setSelectedQuickAction(null);
                  setQuickActionDetails('');
                }}
                className="flex-1 btn-outline py-3 rounded-xl font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-500/5 via-cyan-500/5 to-indigo-500/5"></div>
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-gradient-to-r from-blue-400/30 to-cyan-400/30 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          />
        ))}
      </div>

      <PageHeader
        title="My Aadhaar Portal"
        subtitle="Transparent Lifecycle Management"
        role="Citizen"
        onLogout={handleLogout}
      />

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Aadhaar Status Card with gradient */}
        <div className="glass-card rounded-3xl p-8 mb-12 animate-slide-up group">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="flex-1">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-4">
                Aadhaar Status Overview
              </h2>
              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="flex items-center space-x-4">
                  <div className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
                    {userData.aadhaarNumber}
                  </div>
                  <span className="px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full text-sm font-semibold text-green-800 dark:text-green-300">
                    {userData.status}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Last Updated</div>
                    <div className="font-medium text-gray-900 dark:text-white">{userData.lastUpdated}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Enrolled Since</div>
                    <div className="font-medium text-gray-900 dark:text-white">{userData.enrollmentDate}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"></div>
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Linked Services</div>
                    <div className="font-medium text-gray-900 dark:text-white">{userData.linkedServices}</div>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={handleDownloadHistory}
              className="btn-grad px-8 py-4 text-lg font-semibold group relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Full History
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>

        {/* ==================== APPROVAL WORKFLOW SECTION ==================== */}
        <div className="glass-card rounded-3xl p-8 mb-12 animate-fade-in">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              📋 Change Requests & Approvals
            </h2>
            <button
              onClick={() => setShowRequestModal(true)}
              className="btn-grad px-6 py-2 text-sm font-semibold"
            >
              + Request Changes
            </button>
          </div>

          {/* Request Modal */}
          {showRequestModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className={`${isDarkMode ? 'dark' : ''} bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl`}>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Request Changes</h3>
                
                <div className="space-y-6">
                  {/* Type Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                      Type of Change
                    </label>
                    <select
                      value={requestType}
                      onChange={(e) => setRequestType(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-indigo-500 transition"
                    >
                      <option value="">Select a type...</option>
                      <option value="address_update">Address Update</option>
                      <option value="phone_update">Phone Number Update</option>
                      <option value="email_update">Email Update</option>
                      <option value="biometric_update">Biometric Update</option>
                      <option value="name_correction">Name Correction</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Requirements */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                      Your Requirements/Details
                    </label>
                    <textarea
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder="Describe what changes you need..."
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-indigo-500 transition h-32"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-4">
                    <button
                      onClick={handleRequestChanges}
                      disabled={loading}
                      className="flex-1 btn-grad py-3 rounded-xl font-semibold disabled:opacity-50"
                    >
                      {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                    <button
                      onClick={() => setShowRequestModal(false)}
                      className="flex-1 btn-outline py-3 rounded-xl font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pending Requests */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">⏳ Pending Requests</h3>
            {loadingApprovals ? (
              <p className="text-gray-600 dark:text-gray-400">Loading...</p>
            ) : approvalRequests.length > 0 ? (
              <div className="space-y-4">
                {approvalRequests.map((req, idx) => (
                  <div key={idx} className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-4 rounded-xl border-l-4 border-yellow-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Request ID: {req.request_id}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{req.requirements}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">Status: {req.status}</p>
                      </div>
                      <span className="px-3 py-1 bg-yellow-200 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 text-xs font-semibold rounded-full">
                        PENDING
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400 py-4">No pending requests</p>
            )}
          </div>

          {/* Approved Requests */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">✅ Approved Requests</h3>
            {approvedRequests.length > 0 ? (
              <div className="space-y-4">
                {approvedRequests.map((req, idx) => (
                  <div key={idx} className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-xl border-l-4 border-green-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Request ID: {req.request_id}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{req.notes || 'Approved'}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">Approved on: {new Date(req.timestamp).toLocaleDateString()}</p>
                      </div>
                      <span className="px-3 py-1 bg-green-200 dark:bg-green-900/50 text-green-800 dark:text-green-300 text-xs font-semibold rounded-full">
                        APPROVED
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400 py-4">No approved requests</p>
            )}
          </div>
        </div>

        {/* Lifecycle Timeline with animated dots */}
        <div className="glass-card rounded-3xl p-8 mb-12 animate-fade-in">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
            Lifecycle Journey
          </h2>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-12 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 via-indigo-500 to-purple-500"></div>

            {timelineEvents.map((item, index) => (
              <div
                key={index}
                className="relative flex items-start mb-12 animate-slide-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Animated dot */}
                <div className="absolute left-10 w-6 h-6 rounded-full flex items-center justify-center z-10">
                  <div className={`w-4 h-4 rounded-full ${item.status === 'Completed' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                    item.status === 'In Progress' ? 'bg-gradient-to-r from-blue-500 to-cyan-500 animate-pulse' :
                      'bg-gradient-to-r from-yellow-500 to-amber-500'
                    }`}></div>
                  <div className="absolute -inset-2 bg-current rounded-full opacity-20 animate-ping"></div>
                </div>

                {/* Event content */}
                <div className="ml-24 flex-1">
                  <div className="glass-card rounded-2xl p-6 group hover:shadow-xl transition-all duration-300">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-3">
                          <span className="text-2xl">{item.icon}</span>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{item.event}</h3>
                            <p className="text-gray-600 dark:text-gray-400">{item.location}</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900 dark:text-white mb-2">{item.date}</div>
                        <span className={`px-4 py-2 inline-flex text-sm font-semibold rounded-full ${item.status === 'Completed'
                          ? 'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-800 dark:text-green-300'
                          : item.status === 'In Progress'
                            ? 'bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 text-blue-800 dark:text-blue-300 animate-pulse'
                            : 'bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 text-yellow-800 dark:text-yellow-300'
                          }`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ==================== NEW ENROLLMENT SECTION ==================== */}
        {enrollmentLoginId && (
          <div className="glass-card rounded-3xl p-8 mb-12 animate-fade-in bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-300 dark:border-green-700">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-green-900 dark:text-green-300 mb-2">
                  🆕 New Enrollment Status
                </h2>
                <p className="text-green-700 dark:text-green-400">
                  Your new Aadhaar enrollment is being processed
                </p>
              </div>
              <span className="px-4 py-2 bg-green-100 dark:bg-green-900/30 rounded-full text-sm font-bold text-green-800 dark:text-green-300">
                IN PROGRESS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-l-4 border-green-500">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Your Login ID</p>
                <p className="text-2xl font-mono font-bold text-gray-900 dark:text-white break-all">{enrollmentLoginId}</p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  ✓ Valid only for your new enrollment
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Enrollment Status</p>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    <span className="text-gray-800 dark:text-gray-300">✓ Submitted to Admin</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-3 animate-pulse"></span>
                    <span className="text-gray-800 dark:text-gray-300">⏳ Awaiting Verification</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full mr-3"></span>
                    <span className="text-gray-500 dark:text-gray-500">Pending Final Approval</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-6 rounded-xl">
              <p className="text-sm text-blue-800 dark:text-blue-300 font-semibold mb-2">
                📋 What happens next?
              </p>
              <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                <li>✓ Operator has submitted your enrollment details to the admin for verification</li>
                <li>✓ Admin will verify your documents and biometric data</li>
                <li>✓ You'll receive a notification when your new Aadhaar is ready</li>
                <li>✓ Your enrollment status will appear in the Lifecycle Journey below</li>
              </ul>
            </div>
          </div>
        )}

        {/* Request Status Section */}
        <div className="glass-card rounded-3xl p-8 mb-12 animate-fade-in animation-delay-300">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Active Requests</h2>
            <button
              onClick={() => handleNewRequest('update')}
              className="btn-grad px-8 py-3 text-lg font-semibold group relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                + New Request
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading requests...</p>
            </div>
          ) : requests.length > 0 ? (
            <div className="space-y-4">
              {requests.map((request, index) => (
                <div
                  key={request.id}
                  className="glass-card rounded-2xl p-6 group hover:shadow-xl hover:scale-[1.01] transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-3">
                        <div className={`w-3 h-3 rounded-full ${request.status === 'Approved' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                          request.status === 'Pending' ? 'bg-gradient-to-r from-yellow-500 to-amber-500 animate-pulse' :
                            'bg-gradient-to-r from-red-500 to-pink-500'
                          }`}></div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{request.type}</h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">Reference: {request.reference}</p>
                        </div>
                      </div>
                      {request.remarks && (
                        <p className="text-gray-700 dark:text-gray-300 mt-3 text-sm">{request.remarks}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className={`px-4 py-2 rounded-full text-sm font-semibold mb-2 ${request.status === 'Approved'
                        ? 'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-800 dark:text-green-300'
                        : request.status === 'Pending'
                          ? 'bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 text-yellow-800 dark:text-yellow-300 animate-pulse'
                          : 'bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/30 dark:to-pink-900/30 text-red-800 dark:text-red-300'
                        }`}>
                        {request.status}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{request.date}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed border-gray-300/50 dark:border-gray-700/50 rounded-2xl">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No Active Requests</h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Submit a new request to track its progress here. Your requests will appear in this section.
              </p>
            </div>
          )}
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Update Frequency Card */}
          <div className="glass-card rounded-3xl p-8 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Update Frequency Analysis</h2>
            <div className="flex flex-col items-center justify-center h-64">
              <div className="relative w-48 h-48 mb-6">
                {/* Animated ring */}
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" strokeOpacity="0.1" />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="url(#gradient1)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray="283"
                    strokeDashoffset="70"
                    transform="rotate(-90 50 50)"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="283"
                      to="70"
                      dur="2s"
                      fill="freeze"
                    />
                  </circle>
                  <defs>
                    <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4f46e5" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent">4</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Updates</div>
                </div>
              </div>
              <p className="text-center text-gray-700 dark:text-gray-300">
                Your Aadhaar maintenance shows optimal frequency
                <span className="block text-sm text-gray-500 dark:text-gray-500 mt-1">
                  Average: 1 update every 2 years
                </span>
              </p>
            </div>
          </div>

          {/* Lifecycle Events Card */}
          <div className="glass-card rounded-3xl p-8 animate-fade-in animation-delay-150">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Lifecycle Events Distribution</h2>
            <div className="h-64 flex items-center justify-center">
              <div className="relative w-48 h-48">
                {/* Animated pie chart */}
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="#4f46e5" opacity="0.1" />
                  <path d="M50,50 L50,5 A45,45 0 0,1 95,50 Z" fill="#4f46e5">
                    <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" />
                  </path>
                  <path d="M50,50 L95,50 A45,45 0 0,1 50,95 Z" fill="#7c3aed">
                    <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" begin="0.5s" />
                  </path>
                  <path d="M50,50 L50,95 A45,45 0 0,1 5,50 Z" fill="#a78bfa">
                    <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" begin="1s" />
                  </path>
                  <path d="M50,50 L5,50 A45,45 0 0,1 50,5 Z" fill="#ddd6fe">
                    <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" begin="1.5s" />
                  </path>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">5 Events</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total lifecycle</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-6">
              {['Enrollment', 'Updates', 'Verifications', 'Services'].map((item, index) => (
                <div key={index} className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 ${index === 0 ? 'bg-gradient-to-r from-indigo-500 to-blue-500' :
                    index === 1 ? 'bg-gradient-to-r from-purple-500 to-pink-500' :
                      index === 2 ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
                        'bg-gradient-to-r from-gray-400 to-gray-300'
                    }`}></div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions with stunning hover effects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => {
                setSelectedQuickAction(action);
                setShowQuickActionModal(true);
                setQuickActionDetails('');
              }}
              className="glass-card rounded-2xl p-6 text-center group hover:shadow-2xl hover:scale-[1.05] transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`relative w-16 h-16 bg-gradient-to-br ${action.color}/20 rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                <span className="text-3xl">{action.icon}</span>
                <div className={`absolute -inset-2 bg-gradient-to-br ${action.color}/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
              </div>
              <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{action.title}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{action.description}</p>
              <div className="mt-4 text-xs font-medium text-gray-500 dark:text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">
                Click to start →
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};

export default CitizenDashboard;