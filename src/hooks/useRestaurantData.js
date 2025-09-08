import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect, useCallback } from 'react';

export const useRestaurantData = () => {
  const { user, restaurantData, fetchRestaurantData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshRestaurantData = useCallback(async () => {
    if (!user) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await fetchRestaurantData(user.id);
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user, fetchRestaurantData]);

  return {
    user,
    restaurantData,
    restaurantId: restaurantData?.id,
    loading,
    error,
    refreshRestaurantData
  };
};
