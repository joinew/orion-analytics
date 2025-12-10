import api from './api';

export const analysisApi = {
  // Get downtime analysis data
  getDowntimeAnalysis: async (params) => {
    const response = await api.get('/api/production/analysis', { params });
    return response.data;
  },

  // Get production records
  getProductionRecords: async (params) => {
    const response = await api.get('/api/production/production-records', { params });
    return response.data;
  }
};

export default analysisApi;
