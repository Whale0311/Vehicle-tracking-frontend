import React from 'react';
import { Card, CardContent, Typography, Box, Grid, LinearProgress } from '@mui/material';
import RouteIcon from '@mui/icons-material/Route';
import TimerIcon from '@mui/icons-material/Timer';
import SpeedIcon from '@mui/icons-material/Speed';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const TripSummary = ({ trip, route }) => {
  if (!trip || !trip.isActive) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Thông tin chuyến đi
          </Typography>
          <Box display="flex" alignItems="center" justifyContent="center" p={3}>
            <Typography variant="body1" color="text.secondary">
              Chưa có chuyến đi đang hoạt động
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  const calculateDistance = () => {
    if (!route || route.length < 2) return 0;
    
    let total = 0;
    for (let i = 1; i < route.length; i++) {
      const R = 6371; // km
      const dLat = (route[i].lat - route[i-1].lat) * Math.PI / 180;
      const dLon = (route[i].lng - route[i-1].lng) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(route[i-1].lat * Math.PI / 180) * 
                Math.cos(route[i].lat * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      total += R * c;
    }
    return total.toFixed(2);
  };

  const calculateDuration = () => {
    const start = new Date(trip.startTime);
    const now = new Date();
    const diff = now - start;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  };

  const calculateAvgSpeed = () => {
    if (!route || route.length === 0) return 0;
    const speeds = route.filter(p => p.speed).map(p => p.speed);
    if (speeds.length === 0) return 0;
    const avg = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    return avg.toFixed(1);
  };

  const distance = calculateDistance();
  const duration = calculateDuration();
  const avgSpeed = calculateAvgSpeed();

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Thông tin chuyến đi
        </Typography>

        <Box mb={2}>
          <Typography variant="caption" color="text.secondary">
            Đang di chuyển...
          </Typography>
          <LinearProgress sx={{ mt: 1 }} />
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <RouteIcon fontSize="small" color="primary" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Quãng đường
                </Typography>
                <Typography variant="h6">
                  {distance} km
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <TimerIcon fontSize="small" color="primary" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Thời gian
                </Typography>
                <Typography variant="h6">
                  {duration}
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <SpeedIcon fontSize="small" color="primary" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Tốc độ TB
                </Typography>
                <Typography variant="h6">
                  {avgSpeed} km/h
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <LocalGasStationIcon fontSize="small" color="primary" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Ước tính xăng
                </Typography>
                <Typography variant="h6">
                  {(distance * 0.08).toFixed(2)}L
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box mt={1} p={1.5} bgcolor="grey.50" borderRadius={1}>
              <Typography variant="caption" color="text.secondary">
                Bắt đầu
              </Typography>
              <Typography variant="body2">
                {format(new Date(trip.startTime), 'dd/MM/yyyy HH:mm:ss', { locale: vi })}
              </Typography>
            </Box>
          </Grid>

          {trip.startLocation && (
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary">
                Điểm xuất phát
              </Typography>
              <Typography variant="body2" fontSize="0.75rem">
                {trip.startLocation.lat?.toFixed(6)}, {trip.startLocation.lng?.toFixed(6)}
              </Typography>
            </Grid>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default TripSummary;