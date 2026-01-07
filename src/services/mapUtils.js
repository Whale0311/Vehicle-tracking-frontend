
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of Earth in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
};

const toRad = (value) => {
  return (value * Math.PI) / 180;
};

export const calculateTotalDistance = (route) => {
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    total += calculateDistance(
      route[i - 1].lat,
      route[i - 1].lng,
      route[i].lat,
      route[i].lng
    );
  }
  return total.toFixed(2);
};

export const getBoundsFromRoute = (route) => {
  if (route.length === 0) return null;
  
  const lats = route.map(point => point.lat);
  const lngs = route.map(point => point.lng);
  
  return [
    [Math.min(...lats), Math.min(...lngs)],
    [Math.max(...lats), Math.max(...lngs)]
  ];
};

export const formatSpeed = (speed) => {
  return `${speed.toFixed(1)} km/h`;
};

export const getSpeedColor = (speed) => {
  if (speed > 80) return '#f44336'; // Quá tốc độ
  if (speed > 60) return '#ff9800'; // Cảnh báo
  if (speed > 0) return '#4caf50'; // Bình thường
  return '#9e9e9e'; // Đang dừng
};