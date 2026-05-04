const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const operatorApi = {
  // Get operator workload data
  getWorkload: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/workload`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching workload:', error);
      throw error;
    }
  },

  // Get operator performance metrics
  getPerformance: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/performance`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching performance:', error);
      throw error;
    }
  },

  // Get activity history
  getActivityHistory: async (limit = 20) => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/activity-history?limit=${limit}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching activity history:', error);
      throw error;
    }
  },

  // Download operator history
  downloadHistory: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/history/download`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Handle file download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `operator-history-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return { success: true };
    } catch (error) {
      console.error('Error downloading history:', error);
      throw error;
    }
  },

  // Submit verification request
  submitVerification: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/verification`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error submitting verification:', error);
      throw error;
    }
  },

  // Get pending applications
  getPendingApplications: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/pending-applications`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching pending applications:', error);
      throw error;
    }
  },

  // Update application status
  updateApplicationStatus: async (applicationId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/application/${applicationId}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating application status:', error);
      throw error;
    }
  },

  // Get stress analysis
  getStressAnalysis: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/stress-analysis`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching stress analysis:', error);
      throw error;
    }
  },

  // Request break
  requestBreak: async (duration) => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/request-break`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ duration }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error requesting break:', error);
      throw error;
    }
  }
};