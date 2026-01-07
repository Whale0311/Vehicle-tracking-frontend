import { useState, useEffect } from 'react';
import socketService from '../services/socket';
import { api } from '../services/api';

export const useDriverAuth = () => {
  const [currentDriver, setCurrentDriver] = useState(null);
  const [authStatus, setAuthStatus] = useState('idle'); // idle, authenticating, authenticated, failed

  useEffect(() => {
      socketService.connect();
    // Listen for driver authentication events
    socketService.onDriverAuth((data) => {
      if (data && data.id) {
        setCurrentDriver(data.driver);
        setAuthStatus('authenticated');
      } else {
        setAuthStatus('failed');
        setTimeout(() => setAuthStatus('idle'), 3000);
      }
    });

    return () => {
      socketService.disconnect();
    };
  }, []);

  const authenticateDriver = async (rfidTag) => {
    try {
      setAuthStatus('authenticating');
      const result = await api.authenticateDriver(rfidTag);
      
      if (result.success) {
        setCurrentDriver(result.driver);
        setAuthStatus('authenticated');
        return result;
      } else {
        setAuthStatus('failed');
        setTimeout(() => setAuthStatus('idle'), 3000);
        return result;
      }
    } catch (error) {
      setAuthStatus('failed');
      setTimeout(() => setAuthStatus('idle'), 3000);
      throw error;
    }
  };

  const logout = () => {
    setCurrentDriver(null);
    setAuthStatus('idle');
  };

  return {
    currentDriver,
    authStatus,
    authenticateDriver,
    logout
  };
};