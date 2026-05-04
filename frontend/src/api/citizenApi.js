const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const citizenApi = {
  // Submit a new request
  submitRequest: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/request`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error submitting request:', error);
      throw error;
    }
  },

  // Get citizen requests
  getRequests: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/requests`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching requests:', error);
      throw error;
    }
  },

  // Get citizen history
  getHistory: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/history`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching history:', error);
      throw error;
    }
  },

  // Download history
  downloadHistory: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/history/download`, {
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
      a.download = `aadhaar-history-${new Date().toISOString().split('T')[0]}.pdf`;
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

  // Get Aadhaar status
  getAadhaarStatus: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/status`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Aadhaar status:', error);
      throw error;
    }
  },

  // Update profile information
  updateProfile: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },

  // Get service centers
  getServiceCenters: async (location) => {
    try {
      const params = new URLSearchParams();
      if (location) {
        params.append('location', location);
      }

      const response = await fetch(`${API_BASE_URL}/citizen/service-centers?${params.toString()}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching service centers:', error);
      throw error;
    }
  },

  // Book appointment
  bookAppointment: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/appointment`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error booking appointment:', error);
      throw error;
    }
  },

  // Track request
  trackRequest: async (requestId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/request/${requestId}/track`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error tracking request:', error);
      throw error;
    }
  }
};