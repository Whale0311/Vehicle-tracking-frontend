import React, { useState, useEffect } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Chip,
  IconButton,
  TextField,
  InputAdornment
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { api } from '../../services/api';

const VehicleList = ({ onSelectVehicle }) => {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicles();
  }, []);

  // --- SỬA LỖI Ở ĐÂY ---
  useEffect(() => {
    // Thêm '?' và '|| ""' để tìm kiếm an toàn, ngay cả khi data là null
    const filtered = vehicles.filter(vehicle =>
      (vehicle.licensePlate?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (vehicle.model?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
    setFilteredVehicles(filtered);
  }, [searchTerm, vehicles]);
  // --- KẾT THÚC SỬA LỖI ---

  const fetchVehicles = async () => {
    try {
      // Code này đã đúng (dựa trên lần sửa trước)
      const response = await api.getVehicles(); 
      setVehicles(response.data);
      setFilteredVehicles(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      setLoading(false);
    }
  };

  const getStatusChip = (status) => {
    // ... (Code này đã đúng)
    const statusMap = {
      active: { label: 'Hoạt động', color: 'success' },
      idle: { label: 'Đang dừng', color: 'warning' },
      offline: { label: 'Ngoại tuyến', color: 'default' }
    };
    const { label, color } = statusMap[status] || statusMap.offline;
    return <Chip label={label} color={color} size="small" />;
  };

  return (
    // ... (Toàn bộ phần JSX render của bạn đã đúng)
    <Paper sx={{ p: 2 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h6">
          Danh sách xe ({filteredVehicles.length})
        </Typography>
        <TextField
          size="small"
          placeholder="Tìm kiếm xe..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Biển số</TableCell>
              <TableCell>Model</TableCell>
              <TableCell>Loại</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Tài xế</TableCell>
              <TableCell align="center">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Đang tải...
                </TableCell>
              </TableRow>
            ) : filteredVehicles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Không tìm thấy xe nào
                </TableCell>
              </TableRow>
            ) : (
              filteredVehicles.map((vehicle) => (
                <TableRow key={vehicle.id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <DirectionsCarIcon fontSize="small" color="action" />
                      {/* Thêm kiểm tra an toàn ở đây nữa cho chắc */}
                      <strong>{vehicle.licensePlate || 'N/A'}</strong>
                    </Box>
                  </TableCell>
                  <TableCell>{vehicle.model || 'N/A'}</TableCell>
                  <TableCell>{vehicle.type || 'N/A'}</TableCell>
                  <TableCell>{getStatusChip(vehicle.status)}</TableCell>
                  <TableCell>{vehicle.currentDriver || 'Chưa có'}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => onSelectVehicle(vehicle)}
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default VehicleList;