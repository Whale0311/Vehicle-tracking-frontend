import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { 
  Paper, 
  Typography, 
  Box,  
  Button, 
  Grid,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import SearchIcon from '@mui/icons-material/Search';
import { api } from '../../services/api';

// Hàm tính toán (Đã sửa lỗi NaN km)
const calculateTotalDistance = (route) => {
  if (!route || route.length < 2) return 0;
  
  const toRad = (val) => val * Math.PI / 180;
  let distance = 0;
  for (let i = 0; i < route.length - 1; i++) {
    const p1 = route[i];
    const p2 = route[i + 1];
    
    if (!p1 || !p2 || isNaN(p1.lat) || isNaN(p1.lng) || isNaN(p2.lat) || isNaN(p2.lng)) {
      continue;
    }

    const R = 6371; // km
    const dLat = toRad(p2.lat - p1.lat);
    const dLon = toRad(p2.lng - p1.lng);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    distance += R * c;
  }
  return distance.toFixed(2);
};

const startIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const endIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// --- Icon Ghim Trung gian ---
const intermediateIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
// --- KẾT THÚC Icon Ghim Trung gian ---

const RouteHistory = ({ vehicleId }) => {
  const [startDate, setStartDate] = useState(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const [endDate, setEndDate] = useState(new Date());
  const [trips, setTrips] = useState([]); 
  const [selectedTrip, setSelectedTrip] = useState(null); 
  const [selectedTripRoute, setSelectedTripRoute] = useState(null); 
  const [loading, setLoading] = useState(false);
  const [mapLoading, setMapLoading] = useState(false); 

  const fetchTripHistory = useCallback(async () => {
    if (!vehicleId) return;

    setLoading(true);
    setSelectedTrip(null); 
    setSelectedTripRoute(null); 
    try {
      const response = await api.getTripHistory(vehicleId, startDate, endDate);
      
      if (response.data && Array.isArray(response.data)) {
        setTrips(response.data);
      } else {
        setTrips([]);
      }
    } catch (error) {
      console.error('Error fetching trip history:', error);
      setTrips([]);
    } finally {
      setLoading(false);
    }
  }, [vehicleId, startDate, endDate]); 

  useEffect(() => {
    fetchTripHistory();
  }, [fetchTripHistory]);

  const handleSearch = () => {
    fetchTripHistory();
  };

  // Hàm handleTripSelect (Tải lộ trình chi tiết)
  const handleTripSelect = async (trip) => {
    setSelectedTrip(trip); 
    setSelectedTripRoute(null); 
    setMapLoading(true); 

    try {
      // Gọi API lấy lộ trình chi tiết
      const response = await api.getGpsTrack(vehicleId, trip.start_time, trip.end_time);
      if (response.track && Array.isArray(response.track)) {
        
        // Ánh xạ và lọc các điểm bị NaN (lỗi cũ)
        const formattedRoute = response.track
          .map(p => ({
            lat: parseFloat(p.latitude),
            lng: parseFloat(p.longitude),
            timestamp: p.timestamp
          }))
          .filter(p => !isNaN(p.lat) && !isNaN(p.lng)); 
          
        setSelectedTripRoute(formattedRoute);
      } else {
        setSelectedTripRoute([]);
      }
    } catch (error) {
      console.error('Error fetching trip track:', error);
      setSelectedTripRoute([]);
    } finally {
      setMapLoading(false);
    }
  };

  const defaultCenter = [21.0285, 105.8542];
  
  const mapCenter = selectedTripRoute && selectedTripRoute.length > 0
    ? [selectedTripRoute[0].lat, selectedTripRoute[0].lng]
    : defaultCenter;

  return (
    <Box>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Lịch sử hành trình
        </Typography>
        
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={5}>
              <DateTimePicker
                label="Từ ngày"
                value={startDate}
                onChange={setStartDate}
                slotProps={{ textField: { fullWidth: true, size: 'small' } }}
              />
            </Grid>
            <Grid item xs={12} sm={5}>
              <DateTimePicker
                label="Đến ngày"
                value={endDate}
                onChange={setEndDate}
                slotProps={{ textField: { fullWidth: true, size: 'small' } }}
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<SearchIcon />}
                onClick={handleSearch}
                disabled={loading}
              >
                {loading ? 'Đang...' : 'Tìm'}
              </Button>
            </Grid>
          </Grid>
        </LocalizationProvider>
      </Paper>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, maxHeight: '600px', overflow: 'auto' }}>
            <Typography variant="h6" gutterBottom>
              Danh sách chuyến đi ({trips.length})
            </Typography>
            
            {loading ? ( 
              <Box display="flex" justifyContent="center" py={3}>
                <CircularProgress />
              </Box>
            ) : trips.length === 0 ? (
              <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
                Không có dữ liệu
              </Typography>
            ) : (
              <List>
                {trips.map((trip, index) => (
                  <React.Fragment key={trip.start_time || index}>
                    <ListItem
                      button
                      selected={selectedTrip?.start_time === trip.start_time}
                      onClick={() => handleTripSelect(trip)}
                    >
                      <ListItemText
                        primary={`Chuyến đi ( ${trip.point_count} điểm )`}
                        secondary={
                          <>
                            <Typography variant="caption" display="block">
                              {new Date(trip.start_time).toLocaleString('vi-VN')}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                    {index < trips.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, height: '600px' }}>
            {mapLoading ? (
              <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                <CircularProgress />
                <Typography variant="body1" color="text.secondary" ml={2}>
                  Đang tải lộ trình...
                </Typography>
              </Box>
            ) : selectedTrip && selectedTripRoute ? (
              <>
                <Typography variant="h6" gutterBottom>
                  Chi tiết chuyến đi
                </Typography>
                <MapContainer
                  center={mapCenter}
                  zoom={13}
                  style={{ height: 'calc(100% - 100px)', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  
                  {/* Đường nối (Polyline) - (Code này đã đúng) */}
                  {selectedTripRoute.length > 0 && (
                    <Polyline
                      positions={selectedTripRoute.map(p => [p.lat, p.lng])}
                      color="#2196f3"
                      weight={4}
                    />
                  )}

                  {/* Ghim bắt đầu (Start marker) - (Code này đã đúng) */}
                  {selectedTripRoute.length > 0 && (
                    <Marker
                      position={[selectedTripRoute[0].lat, selectedTripRoute[0].lng]}
                      icon={startIcon}
                    >
                      <Popup>
                        <strong>Điểm xuất phát</strong><br />
                        {new Date(selectedTrip.start_time).toLocaleString('vi-VN')}
                      </Popup>
                    </Marker>
                  )}

                  {/* --- VẼ CÁC ĐIỂM TRUNG GIAN (SỬA LỖI) --- */}
                  {/* Lặp qua các điểm (slice) từ 1 (bỏ điểm đầu) đến -1 (bỏ điểm cuối) */}
                  {selectedTripRoute.length > 2 && (
                    selectedTripRoute.slice(1,-1)
                      .filter(point => point.speed < 1)
                      .map((point,index)=>(
                        <Marker
                            key = {`stop-${index}`}
                            position={[point.lat, point.lng]}
                            icon={intermediateIcon}
                        >
                          <Popup>
                              Điểm dừng (Stop) {index + 1}<br />
                              Tốc độ: {point.speed.toFixed(1)} km/h<br />
                              Thời gian: {new Date(point.timestamp).toLocaleString('vi-VN')}
                          </Popup>
                        </Marker>
                      )) 
                    )}
                    {/*                  */}

                  {/* Ghim kết thúc (End marker) - (Code này đã đúng) */}
                  {selectedTripRoute.length > 1 && (
                    <Marker
                      position={[
                        selectedTripRoute[selectedTripRoute.length - 1].lat,
                        selectedTripRoute[selectedTripRoute.length - 1].lng
                      ]}
                      icon={endIcon}
                    >
                      <Popup>
                        <strong>Điểm kết thúc</strong><br />
                        {selectedTrip.end_time && new Date(selectedTrip.end_time).toLocaleString('vi-Vn')}
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>

                <Box mt={2}>
                  {/* ... (Phần Quãng đường và Tài xế) ... */}
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Quãng đường
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {calculateTotalDistance(selectedTripRoute)} km
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Tài xế (Nếu có)
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {selectedTrip.driver_name || 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </>
            ) : (
              <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                <Typography variant="body1" color="text.secondary">
                  Chọn một chuyến đi để xem chi tiết
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RouteHistory;