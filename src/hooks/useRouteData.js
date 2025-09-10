import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Hook to prevent rapid navigation from triggering multiple data fetches
export const useRouteData = (fetchFunction, dependencies = []) => {
  const location = useLocation();
  const lastRouteRef = useRef(null);
  const fetchTimeoutRef = useRef(null);
  const isFetchingRef = useRef(false);

  useEffect(() => {
    // Clear any pending fetch
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }

    // If we're already fetching, don't start another fetch
    if (isFetchingRef.current) {
      console.log('Already fetching data, skipping...');
      return;
    }

    // If this is the same route, don't refetch
    if (lastRouteRef.current === location.pathname) {
      console.log('Same route, skipping data fetch');
      return;
    }

    // Debounce the fetch to prevent rapid navigation issues
    fetchTimeoutRef.current = setTimeout(async () => {
      try {
        isFetchingRef.current = true;
        lastRouteRef.current = location.pathname;
        console.log('Fetching data for route:', location.pathname);
        await fetchFunction();
      } catch (error) {
        console.error('Error fetching route data:', error);
      } finally {
        isFetchingRef.current = false;
      }
    }, 100); // 100ms debounce

    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [location.pathname, fetchFunction, ...dependencies]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
      isFetchingRef.current = false;
    };
  }, []);
};
