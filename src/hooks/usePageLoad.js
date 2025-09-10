import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useData } from '../contexts/DataContext';

// Hook to manage page loading state and signal when page is fully loaded
export const usePageLoad = () => {
  const location = useLocation();
  const { completeNavigation, navigationState } = useData();
  const isMountedRef = useRef(true);
  const loadTimeoutRef = useRef(null);

  // Signal that the page is fully loaded and displayed
  const signalPageLoaded = () => {
    if (isMountedRef.current) {
      console.log(`Page fully loaded and displayed for ${location.pathname}, enabling buttons immediately`);
      console.log('Current navigation state:', navigationState);
      
      // Signal completion immediately - pages should only call this when UI is actually ready
      completeNavigation(location.pathname);
    }
  };

  // Auto-signal page loaded after a delay (fallback)
  useEffect(() => {
    if (navigationState.isNavigating && navigationState.targetRoute === location.pathname) {
      // Clear any existing timeout
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }

      // Set a timeout to auto-complete navigation if page doesn't signal completion
      loadTimeoutRef.current = setTimeout(() => {
        console.log(`Auto-completing navigation for ${location.pathname} after timeout`);
        signalPageLoaded();
      }, 1000); // 1 second timeout
    }

    return () => {
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
    };
  }, [location.pathname, navigationState.isNavigating, navigationState.targetRoute]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
    };
  }, []);

  return {
    signalPageLoaded,
    isNavigating: navigationState.isNavigating,
    targetRoute: navigationState.targetRoute
  };
};
