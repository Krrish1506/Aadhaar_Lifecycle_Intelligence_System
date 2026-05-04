const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const approvalApi = {
  // ==================== CITIZEN ENDPOINTS ====================

  citizen_requestChanges: async (citizenId, requestId, requirements) => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/approval/request-changes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          citizen_id: citizenId,
          request_id: requestId,
          requirements: requirements
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error requesting changes:', error);
      throw error;
    }
  },

  citizen_getPendingApprovals: async (citizenId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/approval/pending?citizen_id=${citizenId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching citizen approvals:', error);
      throw error;
    }
  },

  citizen_getApprovalHistory: async (requestId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/approval/history?request_id=${requestId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching approval history:', error);
      throw error;
    }
  },

  citizen_downloadAuditTrail: async (citizenId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/citizen/approval/audit-download?citizen_id=${citizenId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error downloading audit trail:', error);
      throw error;
    }
  },

  // ==================== OPERATOR ENDPOINTS ====================

  operator_getPendingRequests: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/approval/pending`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching pending requests:', error);
      throw error;
    }
  },

  operator_submitChanges: async (operatorId, requestId, citizenId, changes, notes = '') => {
    try {
      const response = await fetch(`${API_BASE_URL}/operator/approval/submit-changes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          operator_id: operatorId,
          request_id: requestId,
          citizen_id: citizenId,
          changes: changes,
          notes: notes
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error submitting changes:', error);
      throw error;
    }
  },

  // ==================== ADMIN ENDPOINTS ====================

  admin_getPendingApprovals: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/approval/pending`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
      throw error;
    }
  },

  admin_getApprovedRequests: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/approval/approved`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching approved requests:', error);
      throw error;
    }
  },

  admin_processApproval: async (adminId, requestId, citizenId, action, notes = '') => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/approval/process`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          admin_id: adminId,
          request_id: requestId,
          citizen_id: citizenId,
          action: action,
          notes: notes
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error processing approval:', error);
      throw error;
    }
  },

  admin_getWorkflowHistory: async (requestId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/approval/workflow-history?request_id=${requestId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching workflow history:', error);
      throw error;
    }
  }
};
