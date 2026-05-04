const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const adminApi = {
  // Get resource recommendation data with optional region filtering
  getResourceRecommendation: async (state = '', district = '') => {
    try {
      const url = new URL(`${API_BASE_URL}/admin/resource-recommendation`);
      if (state) url.searchParams.append('state', state);
      if (district) url.searchParams.append('district', district);

      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching resource recommendation:', error);
      throw error;
    }
  },

  // Get lifecycle stress index with optional region filtering
  getLifecycleStressIndex: async (state = '', district = '') => {
    try {
      const url = new URL(`${API_BASE_URL}/admin/lifecycle-stress-index`);
      if (state) url.searchParams.append('state', state);
      if (district) url.searchParams.append('district', district);

      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching stress index:', error);
      throw error;
    }
  },

  // Get lifecycle intelligence with optional region filtering
  getLifecycleIntelligence: async (state = '', district = '') => {
    try {
      const url = new URL(`${API_BASE_URL}/admin/lifecycle-intelligence`);
      if (state) url.searchParams.append('state', state);
      if (district) url.searchParams.append('district', district);

      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching lifecycle intelligence:', error);
      throw error;
    }
  },

  // Get district intelligence with region filtering
  getDistrictIntelligence: async (state = '', district = '') => {
    try {
      const url = new URL(`${API_BASE_URL}/admin/district-intelligence`);
      if (state) url.searchParams.append('state', state);
      if (district) url.searchParams.append('district', district);

      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching district intelligence:', error);
      throw error;
    }
  },

  // Get forecasted demand
  getForecastedDemand: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/forecasted-demand`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      return await response.json();
    } catch (error) {
      console.error('Error fetching forecasted demand:', error);
      throw error;
    }
  },

  // Get resource gap
  getResourceGap: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/resource-gap`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      return await response.json();
    } catch (error) {
      console.error('Error fetching resource gap:', error);
      throw error;
    }
  },

  // Download history
  downloadHistory: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/history/download`, {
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
      a.download = `admin-audit-trail-${new Date().toISOString().split('T')[0]}.csv`;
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

  // Upload dataset
  uploadDataset: async (file, dataType) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('dataType', dataType);

      const response = await fetch(`${API_BASE_URL}/admin/upload-dataset`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error uploading dataset:', error);
      throw error;
    }
  },

  // Upload infrastructure data
  uploadInfrastructure: async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/admin/infrastructure/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error uploading infrastructure:', error);
      throw error;
    }
  },

  // Submit manual infrastructure data
  submitManualInfrastructure: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/infrastructure/manual`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error submitting infrastructure data:', error);
      throw error;
    }
  },

  // Get audit trail
  getAuditTrail: async (limit = 50) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/audit-trail?limit=${limit}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching audit trail:', error);
      throw error;
    }
  },

  // Get system health metrics
  getSystemHealth: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/system-health`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching system health:', error);
      throw error;
    }
  }
};