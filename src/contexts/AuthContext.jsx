import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { requestQueue } from '../utils/requestQueue';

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

  // Throttled auth check function - stable reference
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
        const { data: { session }, error } = await requestQueue.add(
          () => supabase.auth.getSession(),
          'auth', // High priority for auth requests
          false   // Don't retry auth requests automatically
        );

        if (error) {
          console.error('Auth error:', error);
          // Don't immediately clear user on 429 errors - might be temporary
          if (error.status === 429) {
            console.log('Rate limited on auth check, keeping current user state');
            // Keep current user state, just update cache with shorter TTL
            authCache.current = { 
              user: authCache.current.user, 
              timestamp: now, 
              ttl: 5000 
            };
          } else {
            setError(error.message);
            setUser(null);
            authCache.current = { user: null, timestamp: now, ttl: 5000 };
          }
        } else {
          console.log('Auth session result:', session?.user?.email || 'No user');
          setUser(session?.user || null);
          authCache.current = { user: session?.user || null, timestamp: now, ttl: 30000 };
          setError(null);
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        // Don't clear user state on network errors or rate limiting
        if (err.message.includes('Rate limited') || err.message.includes('429')) {
          console.log('Rate limited on auth check, preserving user state');
          authCache.current = { 
            user: authCache.current.user, 
            timestamp: now, 
            ttl: 5000 
          };
        } else {
          setError(err.message);
          setUser(null);
          authCache.current = { user: null, timestamp: now, ttl: 5000 };
        }
      } finally {
        setLoading(false);
        lastAuthCheck.current = now;
      }
    }, 5000), // Increase throttle to 5 seconds to prevent excessive calls
    []
  );

  // Fetch restaurant data with caching
  const fetchRestaurantData = useCallback(async (userId) => {
    if (!userId) return null;

    try {
      console.log('Fetching restaurant data for user ID:', userId);
      const { data, error } = await requestQueue.add(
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

  // Auth recovery function
  const recoverAuth = useCallback(async () => {
    console.log('Attempting auth recovery...');
    try {
      // Clear cache and force fresh auth check
      authCache.current = { user: null, timestamp: 0, ttl: 0 };
      await throttledAuthCheck();
    } catch (error) {
      console.error('Auth recovery failed:', error);
    }
  }, [throttledAuthCheck]);

  // Initialize auth state - only run once
  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    const initializeAuth = async () => {
      setLoading(true);
      console.log('Initializing auth...');
      await throttledAuthCheck();
    };

    initializeAuth();

    // Listen for auth recovery events
    const handleAuthRecovery = (event) => {
      console.log('Auth recovery event received:', event.detail);
      recoverAuth();
    };

    window.addEventListener('auth-recovery-needed', handleAuthRecovery);

    // Set up auth state change listener - only once
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (event === 'SIGNED_OUT') {
          // Only clear state if this is a legitimate sign out, not due to rate limiting
          console.log('SIGNED_OUT event - checking if legitimate...');
          // Add a small delay to check if this is due to rate limiting
          setTimeout(() => {
            // If we still have a valid session after delay, don't clear state
            supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
              if (!currentSession) {
                console.log('Confirmed sign out - clearing state');
                setUser(null);
                setRestaurantData(null);
                authCache.current = { user: null, timestamp: Date.now(), ttl: 0 };
                requestQueue.clear(); // Clear all pending requests
              } else {
                console.log('Session still valid - ignoring SIGNED_OUT event');
              }
            });
          }, 1000);
          setLoading(false);
        } else if (event === 'SIGNED_IN') {
          // Immediate response for SIGNED_IN events
          console.log('SIGNED_IN event detected, setting user:', session?.user?.email);
          setUser(session?.user || null);
          authCache.current = { user: session?.user || null, timestamp: Date.now(), ttl: 30000 };
          setLoading(false);
          // Note: Restaurant data will be fetched separately when needed by pages
        } else if (event === 'TOKEN_REFRESHED') {
          // Handle token refresh without creating new throttled functions
          console.log('Token refreshed for user:', session?.user?.email);
          setUser(session?.user || null);
          authCache.current = { user: session?.user || null, timestamp: Date.now(), ttl: 30000 };
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('auth-recovery-needed', handleAuthRecovery);
    };
  }, [recoverAuth]); // Add recoverAuth dependency

  // Periodic auth check (less frequent) - only run once
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      // Only check if it's been more than 10 minutes since last check and user is logged in
      if (now - lastAuthCheck.current > 600000 && user) {
        console.log('Periodic auth check triggered');
        throttledAuthCheck();
      }
    }, 300000); // Check every 5 minutes instead of every minute

    return () => clearInterval(interval);
  }, []); // Remove dependency to prevent recreation


  // Manual refresh function
  const refreshAuth = useCallback(async () => {
    setLoading(true);
    authCache.current = { user: null, timestamp: 0, ttl: 0 }; // Clear cache
    await throttledAuthCheck();
    // Note: Restaurant data will be fetched separately when needed by pages
  }, [throttledAuthCheck]);

  // Sign out function
  const signOut = useCallback(async () => {
    try {
      console.log('AuthContext signOut called');
      setLoading(true);
      setUser(null);
      setRestaurantData(null);
      authCache.current = { user: null, timestamp: Date.now(), ttl: 0 };
      
      // Clear all pending requests before signing out
      requestQueue.clear();
      
      await requestQueue.add(
        () => supabase.auth.signOut(),
        'auth',
        false
      );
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
