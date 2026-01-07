import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  IconButton,
  Collapse
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import socketService from '../../services/socket';

const AlertPanel = () => {
  const [alerts, setAlerts] = useState([]);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    socketService.onAlert((alert) => {
      setAlerts(prev => [
        {
          ...alert,
          id: Date.now(),
          timestamp: new Date()
        },
        ...prev
      ].slice(0, 10)); // Keep only last 10 alerts
    });
  }, []);

  const getAlertIcon = (severity) => {
    switch (severity) {
      case 'error':
        return <ErrorIcon color="error" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      default:
        return <InfoIcon color="info" />;
    }
  };

  const getAlertColor = (severity) => {
    switch (severity) {
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      default:
        return 'info';
    }
  };

  const handleDismiss = (alertId) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  if (alerts.length === 0) return null;

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">
          Cảnh báo ({alerts.length})
        </Typography>
        <IconButton size="small" onClick={() => setExpanded(!expanded)}>
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        <List>
          {alerts.map((alert) => (
            <ListItem
              key={alert.id}
              secondaryAction={
                <IconButton edge="end" size="small" onClick={() => handleDismiss(alert.id)}>
                  <CloseIcon />
                </IconButton>
              }
            >
              <ListItemIcon>
                {getAlertIcon(alert.severity)}
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2">{alert.message}</Typography>
                    <Chip
                      label={alert.type}
                      size="small"
                      color={getAlertColor(alert.severity)}
                      variant="outlined"
                    />
                  </Box>
                }
                secondary={alert.timestamp.toLocaleTimeString('vi-VN')}
              />
            </ListItem>
          ))}
        </List>
      </Collapse>
    </Paper>
  );
};

export default AlertPanel;