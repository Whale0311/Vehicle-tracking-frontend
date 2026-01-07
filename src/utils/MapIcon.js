// src/utils/MapIcons.js
import L from 'leaflet';

export const createVehicleIcon = (heading = 0, speed = 0, status = 'active') => {
  // 1. Logic chọn màu sắc
  let color = '#757575'; // Mặc định: Xám (Offline/Mất tín hiệu)

  if (status === 'active') {
    if (speed > 5) {
      color = '#28a745'; // Xanh lá: Đang chạy (> 5km/h)
    } else {
      color = '#dc3545'; // Đỏ: Đang dừng/đỗ
    }
  }

  // 2. Tạo SVG Icon (Hình mũi tên hoặc ô tô)
  // html: Dùng SVG để dễ dàng đổi màu (fill) và xoay (transform)
  const svgIcon = `
    <svg width="40" height="40" viewBox="0 0 40 40" style="transform: rotate(${heading}deg); transition: all 0.3s ease;">
      <circle cx="20" cy="20" r="15" fill="${color}" fill-opacity="0.3" />
      <path d="M20 5 L35 35 L20 28 L5 35 Z" fill="white" stroke="white" stroke-width="2" />
      <path d="M20 8 L32 32 L20 26 L8 32 Z" fill="${color}" />
    </svg>
  `;

  // 3. Trả về đối tượng Leaflet DivIcon
  return L.divIcon({
    className: 'custom-vehicle-icon', // Class rỗng để xóa style mặc định của Leaflet
    html: svgIcon,
    iconSize: [40, 40],
    iconAnchor: [20, 20], // Căn giữa icon (quan trọng khi xoay)
    popupAnchor: [0, -20]
  });
};