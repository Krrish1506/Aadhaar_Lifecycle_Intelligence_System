// Seasonality Analysis API functions

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
};

export const seasonalityApi = {
    /**
     * Get seasonality analysis (peak months, staff planning)
     * @param {string} state - Optional state filter
     * @param {string} district - Optional district filter
     */
    getSeasonality: async (state = '', district = '') => {
        try {
            const url = new URL(`${API_BASE_URL}/admin/seasonality-analysis`);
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
            console.error('Error fetching seasonality analysis:', error);
            throw error;
        }
    },
};
