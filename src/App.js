import React, { useState, useEffect } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Tabs,
  Tab,
  FormControl,
  Select,
  MenuItem
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import MapIcon from '@mui/icons-material/Map';
import HistoryIcon from '@mui/icons-material/History';
import ListIcon from '@mui/icons-material/List';
import VehicleMap from './components/Map/VehicleMap';
import VehicleStatus from './components/Dashboard/VehicleStatus';
import DriverInfo from './components/Dashboard/DriverInfo';
import TripSummary from './components/Dashboard/TripSummary';
import RouteHistory from './components/Map/RouteHistory';
import VehicleList from './components/Vehicle/VehicleList';
import { useVehicleTracking } from './hooks/useVehicleTracking';
import { useDriverAuth } from './hooks/useDriverAuth';
import { api } from './services/api';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

function App() {
  // --- SỬA LỖI 1: Khởi tạo là rỗng thay vì gán cứng ---
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [allVehicles, setAllVehicles] = useState([]); 

  const {
    currentLocation,
    route,
    vehicleInfo,
    currentTrip,
    loading,
    error
  } = useVehicleTracking(selectedVehicleId); // Hook này sẽ đợi selectedVehicleId hợp lệ

  const { logout } = useDriverAuth();

  // Tải danh sách xe cho dropdown
  useEffect(() => {
    const fetchAllVehicles = async () => {
      try {
        const response = await api.getVehicles();
        
        // --- SỬA LỖI 2: Kiểm tra data và tự động chọn xe đầu tiên ---
        if (response.data && response.data.length > 0) {
          setAllVehicles(response.data);
          // Tự động chọn xe đầu tiên trong danh sách
          setSelectedVehicleId(response.data[0].id); 
        }
        // --- KẾT THÚC SỬA LỖI 2 ---
        
      } catch (err) {
        console.error("Failed to fetch vehicle list for dropdown:", err);
      }
    };
    fetchAllVehicles();
  }, []); // Chạy 1 lần khi App khởi động

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleVehicleSelectChange = (event) => {
    setSelectedVehicleId(event.target.value);
  };

  const handleSelectVehicle = (vehicle) => {
    setSelectedVehicleId(vehicle.id);
    setTabValue(0); // Switch to monitoring tab
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <DirectionsCarIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Hệ thống Giám sát Hành trình & Định danh Tài xế
          </Typography>

          <FormControl sx={{ m: 1, minWidth: 200 }} size="small">
            <Select
              variant="standard" 
              // --- SỬA LỖI 3: Thêm '|| ""' để xử lý giá trị rỗng ban đầu
              value={selectedVehicleId || ''}
              onChange={handleVehicleSelectChange}
              displayEmpty
              inputProps={{ 'aria-label': 'Chọn xe' }}
              sx={{
                color: 'white', 
                '& .MuiSelect-icon': {
                  color: 'white' 
                },
                '&:before': { 
                  borderColor: 'rgba(255, 255, 255, 0.7)'
                },
                '&:hover:not(.Mui-disabled):before': { 
                  borderColor: 'white'
                },
              }}
            >
              {/* --- SỬA LỖI 4: Đơn giản hóa logic render ---
                  Nếu danh sách rỗng, không hiển thị gì.
                  Sau khi API chạy, danh sách sẽ được map.
              */}
              {allVehicles.map((vehicle) => (
                <MenuItem key={vehicle.id} value={vehicle.id}>
                  {vehicle.licensePlate || vehicle.id}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 3, mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab icon={<MapIcon />} label="Giám sát" />
            <Tab icon={<HistoryIcon />} label="Lịch sử" />
            <Tab icon={<ListIcon />} label="Danh sách xe" />
          </Tabs>
        </Box>

        {/* Tab 1: Real-time Monitoring */}
        <TabPanel value={tabValue} index={0}>
          {/* Thêm kiểm tra 'selectedVehicleId' 
            để đảm bảo không gọi hook với ID rỗng
          */}
          {!selectedVehicleId ? (
            <Box display="flex" justifyContent="center" p={5}>
              <Typography>Vui lòng chọn một xe để bắt đầu...</Typography>
            </Box>
          ) : loading ? (
            <Box display="flex" justifyContent="center" p={5}>
              <Typography>Đang tải dữ liệu...</Typography>
            </Box>
          ) : error ? (
            <Box display="flex" justifyContent="center" p={5}>
              <Typography color="error">Lỗi: {error}</Typography>
            </Box>
          ) : (
            <Box display="flex" gap={2} flexDirection={{ xs: 'column', lg: 'row' }}>
              {/* Left Panel - Map */}
              <Box flex={2}>
                <VehicleMap
                  currentLocation={currentLocation}
                  route={route}
                  vehicleInfo={vehicleInfo}
                />
              </Box>

              {/* Right Panel - Info Cards */}
              <Box flex={1} display="flex" flexDirection="column" gap={2}>
                <VehicleStatus
                  vehicleInfo={vehicleInfo}
                  currentLocation={currentLocation}
                  currentTrip={currentTrip}
                />
                <DriverInfo driver={vehicleInfo?.currentDriver} onLogout={logout} />
                <TripSummary trip={currentTrip} route={route} />
              </Box>
            </Box>
          )}
        </TabPanel>

        {/* Tab 2: Trip History */}
        <TabPanel value={tabValue} index={1}>
          {selectedVehicleId ? (
            <RouteHistory vehicleId={selectedVehicleId} />
          ) : (
            <Typography>Vui lòng chọn xe để xem lịch sử.</Typography>
          )}
        </TabPanel>

        {/* Tab 3: Vehicle List */}
        <TabPanel value={tabValue} index={2}>
          <VehicleList onSelectVehicle={handleSelectVehicle} />
        </TabPanel>
      </Container>
    </ThemeProvider>
  );
}

export default App;