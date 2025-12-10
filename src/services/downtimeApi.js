import api from './api';

export const downtimeApi = {
  // Get downtime loss analysis data (일별 계획정지/비계획정지)
  getDowntimeLossAnalysis: async (params) => {
    const response = await api.get('/api/downtime-data/loss-analysis', { params });
    return response.data;
  }
};

export default downtimeApi;
