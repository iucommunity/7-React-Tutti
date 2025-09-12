import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [restaurantData, setRestaurantData] = useState(null);

  // Simple auth check function
  const checkAuth = useCallback(async () => {
    try {
      console.log('Checking auth session...');
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Auth error:', error);
        setError(error.message);
        setUser(null);
      } else {
        console.log('Auth session result:', session?.user?.email || 'No user');
        setUser(session?.user || null);
        setError(null);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      setError(err.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch restaurant data
  const fetchRestaurantData = useCallback(async (userId) => {
    if (!userId) return null;

    try {
      console.log('Fetching restaurant data for user ID:', userId);
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching restaurant data:', error);
        throw error;
      }
      
      console.log('Restaurant data fetched successfully:', data);
      return data;
    } catch (err) {
      console.error('Error fetching restaurant data:', err);
      return null;
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      console.log('Initializing auth...');
      await checkAuth();
    };

    initializeAuth();

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (event === 'SIGNED_OUT') {
          console.log('User signed out');
          setUser(null);
          setRestaurantData(null);
          setLoading(false);
        } else if (event === 'SIGNED_IN') {
          console.log('User signed in:', session?.user?.email);
          setUser(session?.user || null);
          setLoading(false);
        } else if (event === 'TOKEN_REFRESHED') {
          console.log('Token refreshed for user:', session?.user?.email);
          setUser(session?.user || null);
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [checkAuth]);


  // Manual refresh function
  const refreshAuth = useCallback(async () => {
    setLoading(true);
    await checkAuth();
  }, [checkAuth]);

  // Sign out function
  const signOut = useCallback(async () => {
    try {
      console.log('AuthContext signOut called');
      setLoading(true);
      setUser(null);
      setRestaurantData(null);
      
      await supabase.auth.signOut();
      console.log('Supabase signOut completed');
    } catch (error) {
      console.error('Sign out error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Function to fetch restaurant data for current user
  const fetchRestaurantDataForUser = useCallback(async () => {
    if (!user?.id) {
      console.log('No user ID available for restaurant data fetch');
      return null;
    }

    try {
      console.log('Fetching restaurant data for user:', user.id);
      const restaurant = await fetchRestaurantData(user.id);
      setRestaurantData(restaurant);
      return restaurant;
    } catch (error) {
      console.error('Error fetching restaurant data:', error);
      return null;
    }
  }, [user?.id, fetchRestaurantData]);

  const value = {
    user,
    restaurantData,
    loading,
    error,
    refreshAuth,
    signOut,
    fetchRestaurantData: (userId) => fetchRestaurantData(userId),
    fetchRestaurantDataForUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
