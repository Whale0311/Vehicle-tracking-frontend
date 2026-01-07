import React from 'react';
import { Card, CardContent, Typography, Box, Grid, Chip } from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SpeedIcon from '@mui/icons-material/Speed';
import PinDropIcon from '@mui/icons-material/PinDrop';
import CategoryIcon from '@mui/icons-material/Category';
import ModelTrainingIcon from '@mui/icons-material/ModelTraining'; // (Ví dụ icon)

const VehicleStatus = ({ vehicleInfo, currentLocation, currentTrip }) => {
  
  const getStatusChip = (status) => {
    if (status === 'active') {
      return <Chip label="Đang di chuyển" color="success" size="small" />;
    }
    if (status === 'idle') {
      return <Chip label="Đang dừng" color="warning" size="small" />;
    }
    return <Chip label="Ngoại tuyến" color="default" size="small" />;
  };

  // --- SỬA Ở ĐÂY: Lấy thông tin từ vehicleInfo ---
  const licensePlate = vehicleInfo?.license_plate || 'N/A';
  const model = vehicleInfo?.model || 'N/A';
  const vehicleType = vehicleInfo?.vehicle_type || 'N/A';
  const status = vehicleInfo?.status || 'offline';
  // --- KẾT THÚC SỬA ---

  const speed = currentLocation?.speed || 0;
  const lat = currentLocation?.lat || 0;
  const lng = currentLocation?.lng || 0;
  const duration = currentTrip?.duration || 0; // Giả sử duration là phút

  const formatDuration = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m`;
  };

  return (
    <Card>
      <CardContent>
        {/* --- SỬA Ở ĐÂY: Hiển thị biển số --- */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" component="div" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DirectionsCarIcon />
            {licensePlate}
          </Typography>
          {getStatusChip(status)}
        </Box>
        {/* --- KẾT THÚC SỬA --- */}

        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <SpeedIcon fontSize="small" color="action" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Tốc độ
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {speed.toFixed(1)} km/h
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <AccessTimeIcon fontSize="small" color="action" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Thời gian chạy
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {formatDuration(duration)}
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" alignItems="center" gap={1}>
              <PinDropIcon fontSize="small" color="action" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Vị trí GPS
                </Typography>
                <Typography variant="body2">
                  {lat.toFixed(6)}, {lng.toFixed(6)}
                </Typography>
              </Box>
            </Box>
          </Grid>
          {/* --- SỬA Ở ĐÂY: Hiển thị model và loại xe --- */}
          <Grid item xs={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <CategoryIcon fontSize="small" color="action" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Loại xe
                </Typography>
                <Typography variant="body2">
                  {vehicleType}
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <ModelTrainingIcon fontSize="small" color="action" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Model
                </Typography>
                <Typography variant="body2">
                  {model}
                </Typography>
              </Box>
            </Box>
          </Grid>
          {/* --- KẾT THÚC SỬA --- */}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default VehicleStatus;