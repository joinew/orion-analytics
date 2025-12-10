import api from './api';

export const productivityApi = {
  // Get productivity analysis data
  getProductivityAnalysis: async (params) => {
    const response = await api.get('/api/productivity/dashboard', { params });
    return response.data;
  },

  // Get KPI summary
  getKPISummary: async (params) => {
    const response = await api.get('/api/productivity/kpi-summary', { params });
    return response.data;
  }
};

export default productivityApi;
