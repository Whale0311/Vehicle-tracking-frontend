import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Box, Paper, Typography } from '@mui/material';
import 'leaflet/dist/leaflet.css';

// --- Fix for default marker icons in Leaflet ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// --- Custom vehicle icon with AI Score Logic ---
// Thêm tham số score và event để đổi màu xe
const vehicleIcon = (heading = 0, speed = 0, score = 100, event = null) => {
  // Logic chọn màu sắc
  let color = '#757575'; // Mặc định: Xám (Đang dừng hoặc Offline)

  // Ưu tiên 1: Sự kiện cảnh báo
  if (event === 'overspeed') {
    color = '#d32f2f'; // Đỏ đậm (Quá tốc độ)
  } else if (event === 'harsh_braking') {
    color = '#ed6c02'; // Cam (Phanh gấp)
  } 
  // Ưu tiên 2: Trạng thái di chuyển & Điểm số
  else if (speed > 0) {
    if (score >= 80) color = '#2e7d32';      // Xanh lá (Lái tốt)
    else if (score >= 50) color = '#ed6c02'; // Cam (Trung bình)
    else color = '#d32f2f';                  // Đỏ (Nguy hiểm)
  }

  // Trả về DivIcon chứa SVG
  return L.divIcon({
    html: `
      <div style="transform: rotate(${heading}deg); text-align: center; transition: all 0.3s ease;">
        <svg width="36" height="36" viewBox="0 0 24 24" style="filter: drop-shadow(0px 2px 2px rgba(0,0,0,0.3));">
          <circle cx="12" cy="12" r="11" fill="white" fill-opacity="0.9"/>
          <path fill="${color}" d="M12,2L8,8H11V14H8L12,20L16,14H13V8H16L12,2Z"/>
        </svg>
      </div>
    `,
    className: 'vehicle-icon',
    iconSize: [36, 36],
    iconAnchor: [18, 18] // Căn giữa icon
  });
};

// --- Helper Component to recenter map ---
const RecenterMap = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, map.getZoom());
    }
  }, [position, map]);
  return null;
};

const VehicleMap = ({ currentLocation, route, vehicleInfo }) => {
  const mapRef = useRef();

  const defaultCenter = [21.0285, 105.8542]; // Hanoi coordinates
  const center = currentLocation 
    ? [currentLocation.lat, currentLocation.lng] 
    : defaultCenter;

  return (
    <Paper sx={{ p: 2, height: '600px' }}>
      <Typography variant="h6" gutterBottom>
        Vị trí hiện tại - {vehicleInfo?.licensePlate || 'N/A'}
      </Typography>
      
      <Box sx={{ height: 'calc(100% - 40px)', position: 'relative' }}>
        <MapContainer
          center={center}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Current location marker */}
          {currentLocation && (
            <>
              <Marker
                position={[currentLocation.lat, currentLocation.lng]}
                icon={vehicleIcon(
                  currentLocation.heading, 
                  currentLocation.speed,
                  currentLocation.score, // Truyền điểm số
                  currentLocation.event  // Truyền sự kiện cảnh báo
                )}
              >
                <Popup>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold', borderBottom: '1px solid #eee', pb: 0.5 }}>
                    {vehicleInfo?.licensePlate}
                  </Typography>
                  
                  <div style={{ marginTop: 8, fontSize: '0.9rem', lineHeight: '1.6' }}>
                    <div>🏎️ Tốc độ: <b>{currentLocation.speed?.toFixed(1)} km/h</b></div>
                    <div>🧭 Hướng: {currentLocation.heading}°</div>
                    
                    {/* Hiển thị Điểm An Toàn */}
                    <div style={{ 
                      marginTop: 4, 
                      color: (currentLocation.score || 100) < 50 ? '#d32f2f' : '#2e7d32',
                      fontWeight: 'bold' 
                    }}>
                      🛡️ Điểm an toàn: {currentLocation.score !== undefined ? currentLocation.score : 100}/100
                    </div>

                    {/* Hiển thị Cảnh Báo nếu có */}
                    {currentLocation.event && (
                      <div style={{ 
                        color: 'white', 
                        background: '#d32f2f', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        marginTop: 4,
                        fontSize: '0.8rem',
                        textAlign: 'center'
                      }}>
                        ⚠️ {currentLocation.event === 'overspeed' ? 'QUÁ TỐC ĐỘ!' : currentLocation.event}
                      </div>
                    )}

                    <div style={{ fontSize: '0.75rem', color: '#666', marginTop: 8, borderTop: '1px solid #eee', paddingTop: 4 }}>
                      🕒 {new Date(currentLocation.timestamp).toLocaleString('vi-VN')}
                    </div>
                  </div>
                </Popup>
              </Marker>
              
              {/* Tự động di chuyển bản đồ theo xe */}
              <RecenterMap position={[currentLocation.lat, currentLocation.lng]} />
            </>
          )}

          {/* Route polyline (Vẽ đường đi) */}
          {route && route.length > 1 && (
            <Polyline
              positions={route.map(point => [point.lat, point.lng])}
              color="#2196f3"
              weight={4}
              opacity={0.7}
            />
          )}
        </MapContainer>
      </Box>

      {/* Footer Info */}
      {currentLocation && (
        <Box sx={{ mt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2">
            Tốc độ: <strong>{currentLocation.speed?.toFixed(1)} km/h</strong>
          </Typography>
          
          {/* Hiển thị nhanh sự kiện ở footer nếu có */}
          {currentLocation.event ? (
             <Typography variant="body2" sx={{ color: 'red', fontWeight: 'bold' }}>
               ⚠️ {currentLocation.event.toUpperCase()}
             </Typography>
          ) : (
            <Typography variant="body2" sx={{ color: 'green' }}>
               ✅ An toàn
            </Typography>
          )}

          <Typography variant="body2">
            Vị trí: <strong>{currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}</strong>
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default VehicleMap;