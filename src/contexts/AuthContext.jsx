import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext({});

// Throttle utility function
const throttle = (func, delay) => {
  let timeoutId;
  let lastExecTime = 0;
  return function (...args) {
    const currentTime = Date.now();
    
    if (currentTime - lastExecTime > delay) {
      func.apply(this, args);
      lastExecTime = currentTime;
    } else {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
        lastExecTime = Date.now();
      }, delay - (currentTime - lastExecTime));
    }
  };
};

// Retry utility with exponential backoff
const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (error.status === 429 && i < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, i) + Math.random() * 1000;
        console.warn(`Rate limited. Retrying in ${delay}ms... (attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [restaurantData, setRestaurantData] = useState(null);
  
  // Cache and throttling refs
  const lastAuthCheck = useRef(0);
  const authCache = useRef({ user: null, timestamp: 0, ttl: 30000 }); // 30 second cache
  const isInitialized = useRef(false);

  // Throttled auth check function
  const throttledAuthCheck = useCallback(
    throttle(async () => {
      const now = Date.now();
      
      // Use cache if still valid
      if (authCache.current.user && (now - authCache.current.timestamp) < authCache.current.ttl) {
        setUser(authCache.current.user);
        setLoading(false);
        return;
      }

      try {
        console.log('Checking auth session...');
        const { data: { session }, error } = await retryWithBackoff(
          () => supabase.auth.getSession()
        );

        if (error) {
          console.error('Auth error:', error);
          setError(error.message);
          setUser(null);
          authCache.current = { user: null, timestamp: now, ttl: 5000 }; // Short cache on error
        } else {
          console.log('Auth session result:', session?.user?.email || 'No user');
          setUser(session?.user || null);
          authCache.current = { user: session?.user || null, timestamp: now, ttl: 30000 };
          setError(null);
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        setError(err.message);
        setUser(null);
        authCache.current = { user: null, timestamp: now, ttl: 5000 };
      } finally {
        setLoading(false);
        lastAuthCheck.current = now;
      }
    }, 2000), // Throttle to max once every 2 seconds
    []
  );

  // Fetch restaurant data with caching
  const fetchRestaurantData = useCallback(async (userId) => {
    if (!userId) return null;

    try {
      console.log('Fetching restaurant data for user ID:', userId);
      const { data, error } = await retryWithBackoff(
        () => supabase
          .from('restaurants')
          .select('*')
          .eq('user_id', userId)
          .single()
      );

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
    if (isInitialized.current) return;
    isInitialized.current = true;

    const initializeAuth = async () => {
      setLoading(true);
      console.log('Initializing auth...');
      await throttledAuthCheck();
    };

    initializeAuth();

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setRestaurantData(null);
          authCache.current = { user: null, timestamp: Date.now(), ttl: 0 };
          setLoading(false);
        } else if (event === 'SIGNED_IN') {
          // Immediate response for SIGNED_IN events
          console.log('SIGNED_IN event detected, setting user:', session?.user?.email);
          setUser(session?.user || null);
          authCache.current = { user: session?.user || null, timestamp: Date.now(), ttl: 30000 };
          setLoading(false);
          
          // Fetch restaurant data if user is signed in
          if (session?.user) {
            console.log('Fetching restaurant data for user:', session.user.id);
            const restaurant = await fetchRestaurantData(session.user.id);
            setRestaurantData(restaurant);
          }
        } else if (event === 'TOKEN_REFRESHED') {
          // Throttle token refresh events
          const throttledHandler = throttle(async () => {
            setUser(session?.user || null);
            authCache.current = { user: session?.user || null, timestamp: Date.now(), ttl: 30000 };
            setLoading(false);
          }, 1000);
          throttledHandler();
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [throttledAuthCheck, fetchRestaurantData]);

  // Periodic auth check (less frequent)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      // Only check if it's been more than 5 minutes since last check
      if (now - lastAuthCheck.current > 300000) {
        throttledAuthCheck();
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [throttledAuthCheck]);


  // Manual refresh function
  const refreshAuth = useCallback(async () => {
    setLoading(true);
    authCache.current = { user: null, timestamp: 0, ttl: 0 }; // Clear cache
    await throttledAuthCheck();
    
    // Get the current user from the session instead of relying on state
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      console.log('refreshAuth - fetching restaurant data for user:', session.user.id);
      const restaurant = await fetchRestaurantData(session.user.id);
      console.log('refreshAuth - restaurant data:', restaurant);
      setRestaurantData(restaurant);
    }
  }, [throttledAuthCheck, fetchRestaurantData]);

  // Sign out function
  const signOut = useCallback(async () => {
    try {
      console.log('AuthContext signOut called');
      setLoading(true);
      setUser(null);
      setRestaurantData(null);
      authCache.current = { user: null, timestamp: Date.now(), ttl: 0 };
      
      await retryWithBackoff(() => supabase.auth.signOut());
      console.log('Supabase signOut completed');
    } catch (error) {
      console.error('Sign out error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = {
    user,
    restaurantData,
    loading,
    error,
    refreshAuth,
    signOut,
    fetchRestaurantData: (userId) => fetchRestaurantData(userId)
  };

  // Debug logging for AuthContext value
  console.log('AuthContext value:', {
    user: user?.email,
    restaurantData,
    loading,
    error
  });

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
