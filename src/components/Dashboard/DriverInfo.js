import React from 'react';
// --- SỬA Ở ĐÂY: Đã xóa 'Button' ---
import { Card, CardContent, Typography, Box, Avatar, Chip } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import BadgeIcon from '@mui/icons-material/Badge';
import PhoneIcon from '@mui/icons-material/Phone';
// --- SỬA Ở ĐÂY: Đã xóa 'LogoutIcon' ---
import SimCardIcon from '@mui/icons-material/SimCard'; 

// --- SỬA Ở ĐÂY: Đã xóa 'onLogout' ---
const DriverInfo = ({ driver }) => {
  if (!driver) {
    return (
      <Card>
        <CardContent>
          <Box display="flex" flexDirection="column" alignItems="center" p={2}>
            <Avatar sx={{ width: 80, height: 80, mb: 2, bgcolor: 'grey.300' }}>
              <PersonIcon fontSize="large" />
            </Avatar>
            <Typography variant="h6" color="text.secondary">
              Chưa có tài xế
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center" mt={1}>
              Vui lòng quẹt thẻ RFID để xác thực
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box display="flex" flexDirection="column" alignItems="center">
          <Avatar 
            src={driver.avatar} 
            sx={{ width: 100, height: 100, mb: 2 }}
          >
            {driver.name?.charAt(0)}
          </Avatar>
          
          <Typography variant="h5" gutterBottom>
            {driver.name}
          </Typography>

          <Chip 
            label="Đang làm việc" 
            color="success" 
            size="small" 
            sx={{ mb: 2 }}
          />

          <Box width="100%" mt={2}>
            {/* (Code này đã đúng) */}
            <Box display="flex" alignItems="center" gap={1} mb={1.5}>
              <SimCardIcon fontSize="small" color="action" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Mã Tài xế (RFID Tag)
                </Typography>
                <Typography variant="body2" fontFamily="monospace">
                  {driver.tag_id || 'N/A'} 
                </Typography>
              </Box>
            </Box>

            {/* (Code này đã đúng) */}
            <Box display="flex" alignItems="center" gap={1} mb={1.5}>
              <PhoneIcon fontSize="small" color="action" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Số điện thoại
                </Typography>
                <Typography variant="body2">
                  {driver.phone_number || 'N/A'}
                </Typography>
              </Box>
            </Box>

            {/* (Code này đã đúng) */}
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <BadgeIcon fontSize="small" color="action" />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Giấy phép lái xe
                </Typography>
                <Typography variant="body2">
                  {driver.license_number || 'N/A'}
                </Typography>
              </Box>
            </Box>

            {/* --- SỬA Ở ĐÂY: Đã xóa toàn bộ khối {onLogout && (...)} --- */}
            
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default DriverInfo;