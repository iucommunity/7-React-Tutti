import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect, useCallback } from 'react';

export const useRestaurantData = () => {
  const { user, restaurantData, loading: authLoading, error: authError, fetchRestaurantData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Debug logging
  console.log('useRestaurantData - user:', user?.email, 'restaurantData:', restaurantData, 'authLoading:', authLoading);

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

  // Try different possible field names for restaurant ID
  const restaurantId = restaurantData?.id || restaurantData?.restaurant_id || restaurantData?.restaurantId;
  
  console.log('useRestaurantData - restaurantId calculation:', {
    'restaurantData?.id': restaurantData?.id,
    'restaurantData?.restaurant_id': restaurantData?.restaurant_id,
    'restaurantData?.restaurantId': restaurantData?.restaurantId,
    'final restaurantId': restaurantId
  });

  return {
    user,
    restaurantData,
    restaurantId,
    loading: authLoading || loading,
    error: authError || error,
    refreshRestaurantData
  };
};
