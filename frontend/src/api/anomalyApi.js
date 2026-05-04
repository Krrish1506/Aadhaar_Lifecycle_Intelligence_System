// Anomaly Detection API functions for Admin Dashboard

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
};

export const anomalyApi = {
    /**
     * Get anomaly detection results (fraud/suspicious patterns)
     * @param {string} state - Optional state filter
     * @param {string} district - Optional district filter
     * @param {number} minScore - Minimum anomaly score (0-1)
     */
    getAnomalies: async (state = '', district = '', minScore = 0.5) => {
        try {
            const url = new URL(`${API_BASE_URL}/admin/anomaly-detection`);
            if (state) url.searchParams.append('state', state);
            if (district) url.searchParams.append('district', district);
            url.searchParams.append('min_score', minScore.toString());

            const response = await fetch(url, {
                method: 'GET',
                headers: getAuthHeaders(),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching anomalies:', error);
            throw error;
        }
    },

    /**
     * Train anomaly detection model
     * @param {number} contamination - Expected proportion of anomalies (default 0.05)
     */
    trainModel: async (contamination = 0.05) => {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/train-anomaly-model`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ contamination }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error training model:', error);
            throw error;
        }
    },
};
