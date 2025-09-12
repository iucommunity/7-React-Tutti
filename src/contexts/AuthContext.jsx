import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sign out function
  const signOut = useCallback(async () => {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Sign out error:', error);
        setError(error.message);
      } else {
        setUser(null);
        setError(null);
      }
    } catch (err) {
      console.error('Sign out error:', err);
      setError(err.message);
    } finally {
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    // Initial auth check

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setError(null);
        } else if (event === 'SIGNED_IN') {
          setUser(session?.user || null);
          setError(null);
        } else if (event === 'TOKEN_REFRESHED') {
          // Only update user if the user ID actually changed
          setUser(prevUser => {
            const newUser = session?.user || null;
            if (prevUser?.id !== newUser?.id) {
              return newUser;
            }
            return prevUser; // Keep the same reference to prevent re-renders
          });
          setError(null);
        }
        
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []); // Remove checkAuth dependency

  const value = useMemo(() => ({
    user,
    loading,
    error,
    signOut
  }), [user, loading, error, signOut]);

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