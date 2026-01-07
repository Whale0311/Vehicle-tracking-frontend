import axios from 'axios';

// --- SỬA ĐOẠN NÀY ---
// 1. Lấy Host từ env (hoặc mặc định localhost:5000)
const BASE_HOST = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// 2. Luôn nối thêm /api vào cuối
const API_BASE_URL = `${BASE_HOST}/api`; 
// Kết quả đảm bảo: http://localhost:5000/api
// --------------------

export const api = {
  // Vehicle APIs
  getVehicles: async () => {
    // Lúc này URL sẽ là: http://localhost:5000/api/vehicles -> ĐÚNG
    const response = await axios.get(`${API_BASE_URL}/vehicles`); 
    return response.data;
  },

  getVehicleById: async (vehicleId) => {
    const response = await axios.get(`${API_BASE_URL}/vehicles/${vehicleId}`);
    return response.data;
  },

  getCurrentLocation: async (vehicleId) => {
    const response = await axios.get(`${API_BASE_URL}/vehicles/${vehicleId}/location`);
    return response.data;
  },

  // Trip/Route APIs
  getTripHistory: async (vehicleId, startDate, endDate) => {
    const response = await axios.get(`${API_BASE_URL}/trips/history/${vehicleId}`, {
      params: { startDate, endDate }
    });
    return response.data;
  },

  // Hàm bạn đã sửa tay giữ nguyên logic, chỉ hưởng lợi từ API_BASE_URL mới
  getGpsTrack: async (vehicleId, start_time, end_time) => {
    const response = await axios.get(`${API_BASE_URL}/trips/details/${vehicleId}`, {
      params: { 
        start_time: start_time,
        end_time: end_time
      }
    });
    return response.data.data; 
  },

  getCurrentTrip: async (vehicleId) => {
    const response = await axios.get(`${API_BASE_URL}/trips/current/${vehicleId}`);
    return response.data;
  },

  // Driver APIs
  authenticateDriver: async (rfidTag) => {
    const response = await axios.post(`${API_BASE_URL}/drivers/authenticate`, {
      rfidTag
    });
    return response.data;
  },

  getDriverInfo: async (driverId) => {
    const response = await axios.get(`${API_BASE_URL}/drivers/${driverId}`);
    return response.data;
  },

  getDriverTrips: async (driverId, limit = 10) => {
    const response = await axios.get(`${API_BASE_URL}/drivers/${driverId}/trips`, {
      params: { limit }
    });
    return response.data;
  },

  // Analytics
  getVehicleStats: async (vehicleId, period = '7d') => {
    const response = await axios.get(`${API_BASE_URL}/analytics/vehicle/${vehicleId}`, {
      params: { period }
    });
    return response.data;
  }
};