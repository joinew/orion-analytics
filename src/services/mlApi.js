import api from './api';

export const mlApi = {
  // Get ML dashboard data
  getDashboardData: async () => {
    const response = await api.get('/api/ml/dashboard');
    return response.data;
  },

  // Get product analysis
  getProductAnalysis: async (params) => {
    const response = await api.post('/api/ml/downtime/product-analysis', params);
    return response.data;
  },

  // Get volume trends
  getVolumeTrends: async (params) => {
    const response = await api.get('/api/ml/downtime/volume-trends', { params });
    return response.data;
  }
};

export default mlApi;
