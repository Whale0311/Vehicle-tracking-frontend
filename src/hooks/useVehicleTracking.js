import { useState, useEffect, useCallback, useRef } from 'react';
import socketService from '../services/socket';
import { api } from '../services/api';

// --- HELPER: Format dữ liệu GPS từ Backend ---
const formatLocationData = (data) => {
  if (!data) return null;
  return {
    lat: parseFloat(data.latitude),
    lng: parseFloat(data.longitude),
    speed: data.speed ? parseFloat(data.speed) : 0,
    heading: data.heading ? parseFloat(data.heading) : 0,
    timestamp: data.timestamp
  };
};

export const useVehicleTracking = (vehicleId) => {
  // State quản lý dữ liệu
  const [currentLocation, setCurrentLocation] = useState(null);
  const [route, setRoute] = useState([]);
  const [vehicleInfo, setVehicleInfo] = useState(null); // Chứa cả driver info
  const [currentTrip, setCurrentTrip] = useState(null);
  
  // State quản lý UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- OPTIMIZATION: Dùng Ref để giữ giá trị currentTrip ---
  // Giúp truy cập state mới nhất trong socket callback mà không cần re-run useEffect liên tục
  const currentTripRef = useRef(currentTrip);
  
  // Đồng bộ Ref với State mỗi khi currentTrip thay đổi
  useEffect(() => {
    currentTripRef.current = currentTrip;
  }, [currentTrip]);

  // --- HÀM FETCH DATA TRUNG TÂM ---
  // isRefresh = true: Gọi khi nhận sự kiện RFID (không hiện loading che màn hình)
  // isRefresh = false: Gọi khi mới vào trang (hiện loading)
  const fetchData = useCallback(async (isRefresh = false) => {
    if (!vehicleId) return;

    try {
      if (!isRefresh) setLoading(true);
      setError(null);

      // 1. Fetch thông tin xe (API này phải trả về cả thông tin tài xế hiện tại)
      const vehiclePromise = api.getVehicleById(vehicleId);

      // 2. Fetch vị trí & chuyến đi (Bắt lỗi 404 để không crash nếu xe chưa chạy)
      const locationPromise = api.getCurrentLocation(vehicleId)
        .catch(e => e.response?.status === 404 ? { data: null } : Promise.reject(e));
      
      const tripPromise = api.getCurrentTrip(vehicleId)
        .catch(e => e.response?.status === 404 ? { data: null } : Promise.reject(e));

      // Chạy song song 3 requests
      const [vehicleRes, locationRes, tripRes] = await Promise.all([
        vehiclePromise,
        locationPromise,
        tripPromise
      ]);

      if (!vehicleRes?.data) throw new Error("Không thể tải thông tin xe.");

      // Cập nhật State
      setVehicleInfo(vehicleRes.data); // Data này sẽ chứa: { ..., driver: { name: '...' } }
      setCurrentLocation(formatLocationData(locationRes.data));
      setCurrentTrip(tripRes.data);

      // Nếu đang load lần đầu và có chuyến đi, vẽ lại lộ trình cũ
      if (!isRefresh && tripRes.data?.route) {
        setRoute(tripRes.data.route.map(formatLocationData));
      }

    } catch (err) {
      console.error("Tracking Data Error:", err);
      // Nếu refresh ngầm thì log lỗi console, không hiện lỗi UI để tránh làm phiền user
      if (!isRefresh) setError(err.message || "Lỗi tải dữ liệu");
    } finally {
      if (!isRefresh) setLoading(false);
    }
  }, [vehicleId]);

  // 1. Gọi dữ liệu lần đầu khi component mount hoặc đổi xe
  useEffect(() => {
    fetchData(false); 
  }, [fetchData]);

  // 2. Thiết lập WebSocket
  useEffect(() => {
    if (!vehicleId) return;

    console.log(`📡 Kết nối socket cho xe: ${vehicleId}`);
    socketService.connect();

    // -- Handler A: Cập nhật GPS --
    const handleLocationUpdate = (data) => {
      const formatted = formatLocationData(data);
      setCurrentLocation(formatted);
      
      // Nếu đang có chuyến đi, nối thêm điểm vào đường vẽ (Route)
      if (currentTripRef.current) {
        setRoute(prev => [...prev, formatted]);
      }
    };

    // -- Handler B: Sự kiện Bắt đầu/Kết thúc chuyến --
    const handleTripEvent = (tripData) => {
      if (tripData.type === 'trip_started') {
        setCurrentTrip(tripData.trip);
        setRoute([]); // Xóa đường cũ, bắt đầu vẽ đường mới
      } else if (tripData.type === 'trip_ended') {
        setCurrentTrip(null);
        // Tùy chọn: Gọi fetchData(true) để đồng bộ lại dữ liệu tổng thể
      }
    };

    // -- Handler C: RFID Update (Thay thế useDriverAuth) --
    const handleRfidUpdate = (rfidData) => {
      console.log("💳 Nhận tín hiệu RFID:", rfidData);

      // Kiểm tra xem sự kiện này có phải của xe đang theo dõi không
      // Backend cần gửi device_id hoặc vehicle_id trong gói tin rfid_update
      if (rfidData.device_id === vehicleId || rfidData.vehicle_id === vehicleId) {
        console.log("🔄 Phát hiện tài xế mới, cập nhật lại thông tin xe...");
        fetchData(true); // Refresh ngầm: Gọi lại API getVehicleById để lấy tên tài xế mới
      }
    };

    // Đăng ký sự kiện
    socketService.subscribeToVehicle(vehicleId, handleLocationUpdate);
    socketService.onTripEvent(handleTripEvent);
    
    // Đăng ký sự kiện RFID (Tên sự kiện phải khớp với Backend của bạn: 'rfid_update')
    socketService.socket.on('rfid_update', handleRfidUpdate);

    // Cleanup khi unmount hoặc đổi xe
    return () => {
      socketService.unsubscribeFromVehicle(vehicleId);
      socketService.socket.off('rfid_update', handleRfidUpdate);
      socketService.disconnect();
    };
    
  }, [vehicleId, fetchData]); // Dependency array chuẩn

  return {
    vehicleInfo,    // Chứa thông tin xe + tài xế
    currentLocation,
    route,
    currentTrip,
    loading,
    error,
    refreshData: () => fetchData(true) // Cho phép UI gọi refresh thủ công nếu cần
  };
};