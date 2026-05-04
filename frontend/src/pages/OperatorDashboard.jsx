import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import OperatorWorkloadChart from '../components/charts/OperatorWorkloadChart';
import { approvalApi } from '../api/approvalApi';
import { downloadAsPdf } from '../utils/downloadAsPdf';

const OperatorDashboard = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const [operatorData, setOperatorData] = useState({
    loggedInHours: 6.5,
    requestsHandled: 342,
    performanceScore: 92.5,
    stressIndex: 65,
    accuracyRate: 98.7,
    avgHandlingTime: 4.2
  });
  const [loading, setLoading] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [changes, setChanges] = useState('');
  const [notes, setNotes] = useState('');
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [showNewEnrollmentModal, setShowNewEnrollmentModal] = useState(false);
  const [enrollmentFormData, setEnrollmentFormData] = useState({
    full_name: '',
    gender: 'Male',
    date_of_birth: '',
    mobile_number: '',
    email: '',
    house_locality: '',
    village_city: '',
    district: 'District',
    state: 'State',
    pincode: '',
    fingerprint_quality: 'Good',
    iris_scan_quality: 'Good',
    photograph_quality: 'Good',
    proof_of_identity: 'Verified',
    proof_of_address: 'Verified',
    proof_of_dob: 'Verified',
    operator_notes: ''
  });
  const [newEnrollments, setNewEnrollments] = useState([]);
  const [generatedLoginId, setGeneratedLoginId] = useState(null);
  const [showLoginIdModal, setShowLoginIdModal] = useState(false);
  const [activityHistory, setActivityHistory] = useState([
    {
      id: 1,
      time: '09:15 AM',
      type: 'Biometric Verification',
      reference: 'AAD202503150001',
      status: 'Completed',
      duration: '2m 30s'
    },
    {
      id: 2,
      time: '10:45 AM',
      type: 'Address Update',
      reference: 'AAD202503150002',
      status: 'Pending',
      duration: '4m 15s'
    },
    {
      id: 3,
      time: '11:30 AM',
      type: 'Document Verification',
      reference: 'AAD202503150003',
      status: 'Completed',
      duration: '3m 45s'
    },
    {
      id: 4,
      time: '01:15 PM',
      type: 'Enrollment Review',
      reference: 'AAD202503150004',
      status: 'In Progress',
      duration: '5m 20s'
    },
    {
      id: 5,
      time: '02:45 PM',
      type: 'Duplicate Check',
      reference: 'AAD202503150005',
      status: 'Completed',
      duration: '1m 55s'
    }
  ]);

  // Icons for StatCards
  const Icons = {
    Hours: () => (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    Requests: () => (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    Performance: () => (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    Stress: () => (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    ),
    Accuracy: () => (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    Time: () => (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  };

  useEffect(() => {
    // Simulate live data updates
    const interval = setInterval(() => {
      setOperatorData(prev => ({
        ...prev,
        requestsHandled: prev.requestsHandled + Math.floor(Math.random() * 3),
        stressIndex: Math.min(95, Math.max(30, prev.stressIndex + (Math.random() > 0.5 ? 1 : -1)))
      }));
    }, 3000);

    // Load pending requests
    loadPendingRequests();
    
    // Refresh every 5 seconds
    const refreshInterval = setInterval(loadPendingRequests, 5000);

    return () => {
      clearInterval(interval);
      clearInterval(refreshInterval);
    };
  }, []);

  const loadPendingRequests = async () => {
    try {
      setLoadingRequests(true);
      const data = await approvalApi.operator_getPendingRequests();
      setPendingRequests(data.pending_requests || []);
    } catch (error) {
      console.error('Error loading pending requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleEnrollmentFormChange = (e) => {
    const { name, value } = e.target;
    setEnrollmentFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitNewEnrollment = async () => {
    // Validation
    if (!enrollmentFormData.full_name.trim() || !enrollmentFormData.date_of_birth || !enrollmentFormData.mobile_number.trim()) {
      alert('Please fill in all required fields (Name, DOB, Mobile)');
      return;
    }

    try {
      setLoading(true);
      const operatorId = localStorage.getItem('user_id') || 'operator_001';
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

      // Call actual backend endpoint
      const payload = {
        ...enrollmentFormData,
        operator_id: operatorId
      };

      const res = await fetch(`${API_BASE_URL}/operator/enrollment/new`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const response = await res.json();

      if (!response.success) {
        throw new Error(response.message || 'Enrollment failed');
      }

      // Save generated credentials for display
      setGeneratedLoginId({
        id: response.enrollment_id,
        login_id: response.citizen_login_id,
        password: response.citizen_password,
        citizen_name: enrollmentFormData.full_name,
        date_created: new Date().toLocaleString()
      });

      // Add to enrollments list
      setNewEnrollments(prev => [{
        ...response,
        citizen_name: enrollmentFormData.full_name,
        submission_date: new Date().toLocaleString(),
        form_data: enrollmentFormData
      }, ...prev]);

      setShowLoginIdModal(true);
      
      // Reset form
      setEnrollmentFormData({
        full_name: '',
        gender: 'Male',
        date_of_birth: '',
        mobile_number: '',
        email: '',
        house_locality: '',
        village_city: '',
        district: 'District',
        state: 'State',
        pincode: '',
        fingerprint_quality: 'Good',
        iris_scan_quality: 'Good',
        photograph_quality: 'Good',
        proof_of_identity: 'Verified',
        proof_of_address: 'Verified',
        proof_of_dob: 'Verified',
        operator_notes: ''
      });
      setShowNewEnrollmentModal(false);

      // Log activity
      setActivityHistory(prev => [{
        id: prev.length + 1,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'New Enrollment Created',
        reference: response.enrollment_id,
        status: 'Submitted to Admin',
        duration: '0m 05s'
      }, ...prev]);

    } catch (error) {
      console.error('Error creating enrollment:', error);
      alert('Failed to create enrollment');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitChanges = async () => {
    if (!selectedRequest || !changes.trim()) {
      alert('Please select a request and enter changes');
      return;
    }

    try {
      setLoading(true);
      const operatorId = localStorage.getItem('user_id') || 'operator_001';
      
      await approvalApi.operator_submitChanges(
        operatorId,
        selectedRequest.request_id,
        selectedRequest.citizen_id,
        changes,
        notes
      );

      alert('Changes submitted to admin successfully!');
      setShowSubmitModal(false);
      setSelectedRequest(null);
      setChanges('');
      setNotes('');
      loadPendingRequests();
    } catch (error) {
      console.error('Error submitting changes:', error);
      alert('Failed to submit changes');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleDownloadHistory = () => {
    const operatorId = localStorage.getItem('user_id') || 'operator_001';

    const rows = activityHistory.map((entry, i) => [
      i + 1,
      entry.time || '—',
      entry.type || '—',
      entry.reference || '—',
      entry.status || '—',
      entry.duration || '—',
    ]);

    downloadAsPdf({
      title: 'Operator Activity Log',
      subtitle: `Session activity report for Operator ID: ${operatorId}`,
      role: 'Operator',
      accentColor: '#059669',
      summary: {
        'Operator ID': operatorId,
        'Total Activities': activityHistory.length,
        'Completed': activityHistory.filter(e => e.status === 'Completed').length,
        'Pending': activityHistory.filter(e => e.status === 'Pending').length,
        'In Progress': activityHistory.filter(e => e.status === 'In Progress').length,
        'Performance Score': `${operatorData.performanceScore}%`,
      },
      columns: ['#', 'Time', 'Activity Type', 'Reference ID', 'Status', 'Duration'],
      rows,
    });
  };

  const handleNewVerification = () => {
    const newActivity = {
      id: activityHistory.length + 1,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'New Verification',
      reference: `AAD${Date.now().toString().slice(-12)}`,
      status: 'Pending',
      duration: '0m 00s'
    };
    setActivityHistory(prev => [newActivity, ...prev]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50 dark:from-gray-900 dark:via-emerald-900/20 dark:to-blue-900/20 transition-all duration-700">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <PageHeader
        title="Operator Intelligence Console"
        subtitle="Workload & Performance Management"
        role="Operator"
        onLogout={handleLogout}
      />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Performance Metrics with live updates */}
        <div className="mb-12 animate-fade-in">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Operational Performance Dashboard
            </h2>
            <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl border border-green-500/20 dark:border-green-400/20">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-green-700 dark:text-green-300">Live Session</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard
              title="Logged-in Hours"
              value={`${operatorData.loggedInHours}h`}
              subtitle="Current shift duration"
              trend={2}
              icon={Icons.Hours}
              loading={loading}
            />
            <StatCard
              title="Requests Handled"
              value={operatorData.requestsHandled.toLocaleString()}
              subtitle="Today's count"
              trend={12}
              icon={Icons.Requests}
              loading={loading}
            />
            <StatCard
              title="Performance Score"
              value={`${operatorData.performanceScore}%`}
              subtitle="Quality benchmark"
              trend={5}
              icon={Icons.Performance}
              loading={loading}
            />
            <StatCard
              title="Stress Index"
              value={`${operatorData.stressIndex}%`}
              subtitle="Workload pressure"
              trend={operatorData.stressIndex > 70 ? -8 : 3}
              icon={Icons.Stress}
              loading={loading}
            />
            <StatCard
              title="Accuracy Rate"
              value={`${operatorData.accuracyRate}%`}
              subtitle="Verification accuracy"
              trend={0.3}
              icon={Icons.Accuracy}
              loading={loading}
            />
            <StatCard
              title="Avg. Handling Time"
              value={`${operatorData.avgHandlingTime}m`}
              subtitle="Per request"
              trend={-1.2}
              icon={Icons.Time}
              loading={loading}
            />
          </div>
        </div>

        {/* Charts & Gauge Section */}
        <div className="mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Workload Analysis Chart */}
            <div className="glass-card rounded-3xl p-8 animate-slide-up group">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Workload Intelligence
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Real-time monitoring with stress alerts
                  </p>
                </div>
                <div className="px-4 py-2 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-xl">
                  <select className="bg-transparent border-0 text-sm font-medium text-blue-700 dark:text-blue-300 outline-none">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last quarter</option>
                  </select>
                </div>
              </div>
              <div className="h-80">
                <OperatorWorkloadChart />
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full"></div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">Workload</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gradient-to-r from-red-500 to-orange-500 rounded-full"></div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">Stress</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-500">
                    Peak: 11:00 AM - 03:00 PM
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Gauge */}
            <div className="glass-card rounded-3xl p-8 animate-slide-up animation-delay-150 group">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
                Performance Analytics
              </h3>

              <div className="flex flex-col items-center justify-center h-80">
                {/* Animated Gauge */}
                <div className="relative w-64 h-64">
                  {/* Outer ring */}
                  <div className="absolute inset-0 rounded-full border-8 border-gray-200 dark:border-gray-700"></div>

                  {/* Performance ring */}
                  <div
                    className="absolute inset-2 rounded-full border-8 border-transparent"
                    style={{
                      borderTopColor: '#4f46e5',
                      borderRightColor: '#6366f1',
                      borderBottomColor: '#8b5cf6',
                      borderLeftColor: '#a78bfa',
                      transform: `rotate(${(operatorData.performanceScore / 100) * 360}deg)`,
                      transition: 'transform 1s ease-out'
                    }}
                  ></div>

                  {/* Inner content */}
                  <div className="absolute inset-8 flex flex-col items-center justify-center">
                    <div className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
                      {operatorData.performanceScore}%
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">Performance Score</div>

                    {/* Rating indicator */}
                    <div className="mt-4 px-4 py-2 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30">
                      <span className="text-sm font-semibold text-green-800 dark:text-green-300">
                        {operatorData.performanceScore > 90 ? 'Excellent' :
                          operatorData.performanceScore > 75 ? 'Good' :
                            operatorData.performanceScore > 60 ? 'Average' : 'Needs Improvement'}
                      </span>
                    </div>
                  </div>

                  {/* Animated dots */}
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-full"
                      style={{
                        left: '50%',
                        top: '4px',
                        transform: `translateX(-50%) rotate(${i * 30}deg) translateY(28px)`,
                        opacity: i % 3 === 0 ? 1 : 0.5
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{operatorData.accuracyRate}%</div>
                    <div className="text-xs text-gray-500 dark:text-gray-500">Accuracy</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{operatorData.avgHandlingTime}m</div>
                    <div className="text-xs text-gray-500 dark:text-gray-500">Avg Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{operatorData.requestsHandled}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-500">Today</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== NEW ENROLLMENT SECTION ==================== */}
        <div className="mb-12">
          <div className="glass-card rounded-3xl p-8">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  🆕 New Aadhaar Enrollment
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Create new citizen enrollments with system-generated login credentials
                </p>
              </div>
              <button
                onClick={() => setShowNewEnrollmentModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-600 transition shadow-lg"
              >
                + New Enrollment
              </button>
            </div>

            {/* New Enrollment Modal */}
            {showNewEnrollmentModal && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className={`${isDarkMode ? 'dark' : ''} bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-4xl w-full shadow-2xl max-h-[90vh] overflow-y-auto`}>
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">New Aadhaar Enrollment Form</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Section 1: Citizen Details */}
                    <div className="md:col-span-2">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-green-500">
                        👤 Citizen Details
                      </h4>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="full_name"
                        value={enrollmentFormData.full_name}
                        onChange={handleEnrollmentFormChange}
                        placeholder="Enter full name"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-green-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Gender <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="gender"
                        value={enrollmentFormData.gender}
                        onChange={handleEnrollmentFormChange}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-green-500 transition"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Date of Birth <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="date_of_birth"
                        value={enrollmentFormData.date_of_birth}
                        onChange={handleEnrollmentFormChange}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-green-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        name="mobile_number"
                        value={enrollmentFormData.mobile_number}
                        onChange={handleEnrollmentFormChange}
                        placeholder="10-digit mobile number"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-green-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={enrollmentFormData.email}
                        onChange={handleEnrollmentFormChange}
                        placeholder="citizen@example.com"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-green-500 transition"
                      />
                    </div>

                    {/* Section 2: Address Details */}
                    <div className="md:col-span-2 mt-4">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-blue-500">
                        🏠 Address Details
                      </h4>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        House/Locality <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="house_locality"
                        value={enrollmentFormData.house_locality}
                        onChange={handleEnrollmentFormChange}
                        placeholder="House number and locality"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Village/City <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="village_city"
                        value={enrollmentFormData.village_city}
                        onChange={handleEnrollmentFormChange}
                        placeholder="Village or city name"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        District <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="district"
                        value={enrollmentFormData.district}
                        onChange={handleEnrollmentFormChange}
                        placeholder="District name"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        State <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={enrollmentFormData.state}
                        onChange={handleEnrollmentFormChange}
                        placeholder="State name"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Pincode <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="pincode"
                        value={enrollmentFormData.pincode}
                        onChange={handleEnrollmentFormChange}
                        placeholder="6-digit pincode"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>

                    {/* Section 3: Biometric Details */}
                    <div className="md:col-span-2 mt-4">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-purple-500">
                        👆 Biometric Details
                      </h4>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Fingerprint Quality
                      </label>
                      <select
                        name="fingerprint_quality"
                        value={enrollmentFormData.fingerprint_quality}
                        onChange={handleEnrollmentFormChange}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-purple-500 transition"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Iris Scan Quality
                      </label>
                      <select
                        name="iris_scan_quality"
                        value={enrollmentFormData.iris_scan_quality}
                        onChange={handleEnrollmentFormChange}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-purple-500 transition"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Photograph Quality
                      </label>
                      <select
                        name="photograph_quality"
                        value={enrollmentFormData.photograph_quality}
                        onChange={handleEnrollmentFormChange}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-purple-500 transition"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                      </select>
                    </div>

                    {/* Section 4: Document Verification */}
                    <div className="md:col-span-2 mt-4">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-orange-500">
                        📄 Document Verification
                      </h4>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Proof of Identity
                      </label>
                      <select
                        name="proof_of_identity"
                        value={enrollmentFormData.proof_of_identity}
                        onChange={handleEnrollmentFormChange}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-orange-500 transition"
                      >
                        <option value="Verified">Verified</option>
                        <option value="Pending">Pending</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Proof of Address
                      </label>
                      <select
                        name="proof_of_address"
                        value={enrollmentFormData.proof_of_address}
                        onChange={handleEnrollmentFormChange}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-orange-500 transition"
                      >
                        <option value="Verified">Verified</option>
                        <option value="Pending">Pending</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Proof of DOB
                      </label>
                      <select
                        name="proof_of_dob"
                        value={enrollmentFormData.proof_of_dob}
                        onChange={handleEnrollmentFormChange}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-orange-500 transition"
                      >
                        <option value="Verified">Verified</option>
                        <option value="Pending">Pending</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>

                    {/* Section 5: Operator Notes */}
                    <div className="md:col-span-2 mt-4">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-indigo-500">
                        📝 Operator Notes
                      </h4>
                    </div>

                    <div className="md:col-span-2">
                      <textarea
                        name="operator_notes"
                        value={enrollmentFormData.operator_notes}
                        onChange={handleEnrollmentFormChange}
                        placeholder="Add any observations or special notes about this enrollment..."
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-indigo-500 transition h-24"
                      />
                    </div>
                  </div>

                  {/* Form Buttons */}
                  <div className="flex gap-4 mt-8">
                    <button
                      onClick={handleSubmitNewEnrollment}
                      disabled={loading}
                      className="flex-1 btn-grad py-3 rounded-xl font-semibold disabled:opacity-50"
                    >
                      {loading ? 'Creating Enrollment...' : '✓ Create Enrollment & Generate Login ID'}
                    </button>
                    <button
                      onClick={() => setShowNewEnrollmentModal(false)}
                      className="flex-1 btn-outline py-3 rounded-xl font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Login ID Display Modal */}
            {showLoginIdModal && generatedLoginId && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className={`${isDarkMode ? 'dark' : ''} bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl`}>
                  <div className="text-center mb-8">
                    <div className="inline-block px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full mb-4">
                      <span className="text-green-800 dark:text-green-300 font-semibold">✓ Enrollment Created Successfully!</span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                      Citizen Login Credentials
                    </h3>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-6 rounded-2xl border-2 border-blue-200 dark:border-blue-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Enrollment ID</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white font-mono break-all">{generatedLoginId.id}</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-2xl border-2 border-green-200 dark:border-green-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Citizen Login ID (Unique & Valid Only for This Enrollment)</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white font-mono break-all">{generatedLoginId.login_id}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        ⚠️ This ID is unique to citizen {generatedLoginId.citizen_name} and valid only for this enrollment
                      </p>
                    </div>

                    <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 rounded-2xl border-2 border-orange-200 dark:border-orange-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Temporary Password</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white font-mono break-all">{generatedLoginId.password}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        Citizen must change this password on first login
                      </p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-2xl border-l-4 border-purple-500">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">📋 Enrollment Details</p>
                      <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                        <p><strong>Citizen Name:</strong> {generatedLoginId.citizen_name}</p>
                        <p><strong>Status:</strong> SUBMITTED_TO_ADMIN</p>
                        <p><strong>Created:</strong> {generatedLoginId.date_created}</p>
                      </div>
                    </div>

                    <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-2xl border-l-4 border-yellow-500">
                      <p className="text-sm text-yellow-800 dark:text-yellow-300 font-semibold">
                        ⚠️ Important: Share these credentials with the citizen securely. They can use this Login ID to access their enrollment status on the Citizen Dashboard.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setShowLoginIdModal(false);
                      setGeneratedLoginId(null);
                    }}
                    className="w-full mt-8 btn-grad py-3 rounded-xl font-semibold"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}

            {/* Recent Enrollments List */}
            {newEnrollments.length > 0 && (
              <div className="mt-8 pt-8 border-t border-gray-200/50 dark:border-gray-700/50">
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Recent New Enrollments</h4>
                <div className="space-y-4">
                  {newEnrollments.map((enrollment, idx) => (
                    <div key={idx} className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-5 rounded-xl border-l-4 border-green-500">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {enrollment.citizen_name}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            ID: {enrollment.enrollment_id}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                            Created: {enrollment.submission_date}
                          </p>
                        </div>
                        <span className="px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full text-sm font-semibold text-green-800 dark:text-green-300">
                          {enrollment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ==================== APPROVAL WORKFLOW SECTION ==================== */}
        <div className="mb-12">
          <div className="glass-card rounded-3xl p-8">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  👥 Citizen Change Requests
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Review & forward citizen requests to admin
                </p>
              </div>
              <span className="px-4 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 rounded-full text-sm font-semibold text-yellow-800 dark:text-yellow-300">
                {pendingRequests.length} Pending
              </span>
            </div>

            {/* Submit Modal */}
            {showSubmitModal && selectedRequest && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className={`${isDarkMode ? 'dark' : ''} bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl max-h-[85vh] overflow-y-auto`}>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Review & Submit Changes</h3>
                  
                  <div className="space-y-6">
                    {/* Citizen Request Details */}
                    <div>
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Citizen's Request:</label>
                      <p className="mt-2 text-gray-900 dark:text-white">{selectedRequest.requirements}</p>
                    </div>

                    {/* Your Changes */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                        Your Changes/Resolution
                      </label>
                      <textarea
                        value={changes}
                        onChange={(e) => setChanges(e.target.value)}
                        placeholder="Describe the changes you're making..."
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-indigo-500 h-24"
                      />
                    </div>

                    {/* Internal Notes */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                        Internal Notes for Admin
                      </label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add any notes..."
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-indigo-500 h-20"
                      />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={handleSubmitChanges}
                        disabled={loading}
                        className="flex-1 bg-gradient-to-r from-indigo-500 to-blue-500 text-white py-3 rounded-lg font-semibold hover:from-indigo-600 hover:to-blue-600 disabled:opacity-50"
                      >
                        {loading ? 'Submitting...' : 'Submit to Admin'}
                      </button>
                      <button
                        onClick={() => {
                          setShowSubmitModal(false);
                          setSelectedRequest(null);
                          setChanges('');
                          setNotes('');
                        }}
                        className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white py-3 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pending Requests List */}
            {loadingRequests ? (
              <p className="text-gray-600 dark:text-gray-400">Loading pending requests...</p>
            ) : pendingRequests.length > 0 ? (
              <div className="space-y-4">
                {pendingRequests.map((req, idx) => (
                  <div key={idx} className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-5 rounded-xl border-l-4 border-yellow-500 group hover:shadow-lg transition-all">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white mb-2">
                          Citizen: {req.citizen_id}
                        </p>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                          <strong>Request:</strong> {req.requirements}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          Request ID: {req.request_id}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedRequest(req);
                          setShowSubmitModal(true);
                        }}
                        className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-sm font-semibold rounded-lg hover:from-indigo-600 hover:to-blue-600 transition whitespace-nowrap ml-4"
                      >
                        Review & Forward
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400 py-8 text-center">No pending citizen requests</p>
            )}
          </div>
        </div>

        {/* Activity History */}
        <div className="mb-12">
          <div className="glass-card rounded-3xl p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Recent Activity Stream
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Live tracking of verification activities
                </p>
              </div>
              <div className="flex space-x-3">
                <select className="px-4 py-2 bg-white/50 dark:bg-gray-800/50 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-sm">
                  <option>Today</option>
                  <option>This Week</option>
                  <option>This Month</option>
                </select>
                <button
                  onClick={handleDownloadHistory}
                  className="btn-outline px-4 py-2 text-sm font-semibold flex items-center group"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Export
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200/50 dark:border-gray-700/50">
              <table className="min-w-full divide-y divide-gray-200/50 dark:divide-gray-700/50">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-900/50">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Time
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Activity Type
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Aadhaar Reference
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Duration
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/30 dark:divide-gray-700/30 bg-white/30 dark:bg-gray-800/30">
                  {activityHistory.map((activity, index) => (
                    <tr
                      key={activity.id}
                      className="hover:bg-gradient-to-r from-green-50/20 to-emerald-50/20 dark:from-green-900/10 dark:to-emerald-900/10 
                               transition-all duration-300 animate-fade-in"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-3 ${activity.status === 'Completed' ? 'bg-green-500' :
                            activity.status === 'In Progress' ? 'bg-blue-500 animate-pulse' : 'bg-yellow-500'
                            }`}></div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{activity.time}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 dark:text-white">{activity.type}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-mono text-gray-700 dark:text-gray-300">{activity.reference}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${activity.status === 'Completed'
                          ? 'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-800 dark:text-green-300'
                          : activity.status === 'In Progress'
                            ? 'bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 text-blue-800 dark:text-blue-300 animate-pulse'
                            : 'bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 text-yellow-800 dark:text-yellow-300'
                          }`}>
                          {activity.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{activity.duration}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick Actions with hover effects */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={handleNewVerification}
            className="glass-card rounded-2xl p-8 text-left group hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 animate-fade-in"
          >
            <div className="relative w-12 h-12 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-xl flex items-center justify-center mb-6">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="absolute -inset-2 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-3">Start Verification</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Begin new Aadhaar verification process with AI assistance
            </p>
            <div className="mt-4 text-xs text-blue-600 dark:text-blue-400 font-medium flex items-center">
              Click to begin →
            </div>
          </button>

          <button className="glass-card rounded-2xl p-8 text-left group hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 animate-fade-in animation-delay-100">
            <div className="relative w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-xl flex items-center justify-center mb-6">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="absolute -inset-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-3">Wellness Break</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Schedule rest period to manage stress and maintain performance
            </p>
            <div className="mt-4 text-xs text-green-600 dark:text-green-400 font-medium flex items-center">
              15 min recommended →
            </div>
          </button>

          <button className="glass-card rounded-2xl p-8 text-left group hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 animate-fade-in animation-delay-200">
            <div className="relative w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-xl flex items-center justify-center mb-6">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <div className="absolute -inset-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-3">Performance Insights</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Generate detailed performance analysis and improvement recommendations
            </p>
            <div className="mt-4 text-xs text-purple-600 dark:text-purple-400 font-medium flex items-center">
              View insights →
            </div>
          </button>
        </div>
      </main>
    </div>
  );
};

export default OperatorDashboard;
