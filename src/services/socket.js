import { io } from 'socket.io-client';

// CẬP NHẬT: Port fallback là 1500 (Theo code server bạn gửi)
// Nếu server chạy port 5000, hãy sửa số này hoặc cập nhật file .env
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:1500';

class SocketService {
  constructor() {
    this.socket = null;
    // Map lưu trữ listener để tránh trùng lặp khi re-render
    this.activeListeners = new Map();
  }

  connect() {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10
    });
    
    this.socket.on('connect', () => {
      console.log('✅ [Socket] Connected to tracking server');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ [Socket] Disconnected from server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('⚠️ [Socket] Connection error:', error.message);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Đăng ký nhận dữ liệu GPS của một xe
   */
  subscribeToVehicle(vehicleId, callback) {
    if (!this.socket) this.connect();

    this.socket.emit('join_vehicle', vehicleId);

    // Wrapper để filter đúng device_id
    const listener = (data) => {
      if (data.device_id === vehicleId) {
        callback(data);
      }
    };

    // Lưu reference
    this.activeListeners.set(`gps_${vehicleId}`, listener);

    // Lắng nghe sự kiện new_gps_data
    this.socket.on('new_gps_data', listener);
    
    console.log(`📡 [Socket] Subscribed to ${vehicleId}`);
  }

  /**
   * Hủy đăng ký nhận dữ liệu xe
   */
  unsubscribeFromVehicle(vehicleId) {
    if (!this.socket) return;

    const listenerKey = `gps_${vehicleId}`;
    const listener = this.activeListeners.get(listenerKey);

    if (listener) {
      this.socket.off('new_gps_data', listener);
      this.activeListeners.delete(listenerKey);
      console.log(`🔕 [Socket] Unsubscribed from ${vehicleId}`);
    }
  }

  // --- CÁC HÀM PHỤ TRỢ ---

  onDriverAuth(callback) {
    if (!this.socket) return;
    this.socket.on('rfid_update', (data) => {
      console.log("💳 Nhận data RFID:", data); 
      callback(data);
    });
  }

  offDriverAuth() {
    if (!this.socket) return;
    this.socket.off('rfid_update');
  }
  // Lắng nghe sự kiện chuyến đi (Bắt đầu/Kết thúc)
  onTripEvent(callback) {
    if (!this.socket) return;
    // Backend cần emit sự kiện có tên 'trip_update' (hoặc sửa tên này cho khớp backend)
    this.socket.on('trip_update', callback);
  }

  // Hủy lắng nghe chuyến đi
  offTripEvent() {
    if (!this.socket) return;
    this.socket.off('trip_update');
  }

}

const socketService = new SocketService();
export default socketService;