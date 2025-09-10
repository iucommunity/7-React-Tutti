import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

const Sidebar = () => {
  const { user, restaurantData } = useAuth();
  const { isLoading, isAnyPageLoading, isNavigationInProgress, navigationState, pageLoadStates, startNavigation } = useData();
  const location = useLocation();
  const [lastClickTime, setLastClickTime] = useState(0);

  // Get display name: restaurant name first, then email, then fallback
  const getDisplayName = () => {
    if (restaurantData?.restaurant_name) {
      return restaurantData.restaurant_name;
    }
    if (user?.email) {
      return user.email;
    }
    return 'User';
  };

  // Get loading state for a specific page
  const getPageLoadingState = (path) => {
    switch (path) {
      case '/dashboard':
      case '/':
        return isLoading.dashboard;
      case '/orders':
        return isLoading.orders;
      case '/restaurant-settings':
        return isLoading.settings;
      case '/menu-management':
        return isLoading.menu;
      case '/billing':
        return isLoading.billing;
      default:
        return false;
    }
  };

  // Check if a specific button should be disabled
  const isButtonDisabled = (path) => {
    // Always disable all buttons when navigation is in progress
    if (isNavigationInProgress) {
      console.log(`Button ${path} disabled - navigation in progress to ${navigationState.targetRoute}`);
      return true;
    }
    
    const isPageLoading = getPageLoadingState(path);
    const isNavigatingToThisPage = navigationState.targetRoute === path;
    
    // Get the page key for checking load state
    let pageKey = 'dashboard'; // default
    if (path === '/dashboard' || path === '/') {
      pageKey = 'dashboard';
    } else if (path === '/orders') {
      pageKey = 'orders';
    } else if (path === '/menu-management') {
      pageKey = 'menu';
    } else if (path === '/restaurant-settings') {
      pageKey = 'settings';
    } else if (path === '/billing') {
      pageKey = 'billing';
    }
    const isPageLoaded = pageLoadStates[pageKey];
    
    // Disable if page is loading or navigating to this specific page
    const shouldDisable = isPageLoading || isNavigatingToThisPage;
    
    if (shouldDisable) {
      console.log(`Button ${path} disabled - page loading: ${isPageLoading}, navigating to this page: ${isNavigatingToThisPage}`);
    }
    
    return shouldDisable;
  };

  // Prevent navigation when pages are loading or rapid clicking
  const handleNavClick = (e, targetPath) => {
    // Block if any navigation is in progress
    if (isNavigationInProgress) {
      e.preventDefault();
      console.log(`Navigation blocked - already navigating to ${navigationState.targetRoute}`);
      return;
    }

    // Block rapid clicking
    const now = Date.now();
    if (now - lastClickTime < 500) { // 500ms cooldown
      e.preventDefault();
      console.log('Navigation blocked - too rapid clicking');
      return;
    }

    // Check if the target page is currently loading
    const isTargetPageLoading = getPageLoadingState(targetPath);
    if (isTargetPageLoading) {
      e.preventDefault();
      console.log(`Navigation blocked - ${targetPath} is loading`);
      return;
    }

    // Start navigation (this will disable all buttons)
    startNavigation(targetPath);
    setLastClickTime(now);
    
    console.log(`Starting navigation to ${targetPath} - all buttons disabled`);
  };

  // Handle profile section click (also needs protection)
  const handleProfileClick = (e) => {
    // Block if any navigation is in progress
    if (isNavigationInProgress) {
      e.preventDefault();
      console.log('Profile click blocked - navigation in progress');
      return;
    }

    // Block rapid clicking
    const now = Date.now();
    if (now - lastClickTime < 500) {
      e.preventDefault();
      console.log('Profile click blocked - too rapid clicking');
      return;
    }
    setLastClickTime(now);
  };

  return (
    <aside className="w-60 bg-cardBg text-textDark p-6 shadow-medium flex flex-col justify-between rounded-none border-r border-gray-200">
      <div>
        <div className="flex items-center px-2 mb-8">
          <img src="/logo.png" alt="AI Orders Logo" className="h-12 mr-2" />
          <span className="text-xl font-bold text-textDark">AI Orders</span>
        </div>
        <nav>
          <ul>
            <li className="mb-2">
              <NavLink
                to="/dashboard"
                onClick={(e) => handleNavClick(e, '/dashboard')}
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}
                  ${isButtonDisabled('/dashboard') ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`
                }
              >
                <span className="flex items-center">
                  Overview
                </span>
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/orders"
                onClick={(e) => handleNavClick(e, '/orders')}
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}
                  ${isButtonDisabled('/orders') ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`
                }
              >
                <span className="flex items-center">
                  Orders
                </span>
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/restaurant-settings"
                onClick={(e) => handleNavClick(e, '/restaurant-settings')}
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}
                  ${isButtonDisabled('/restaurant-settings') ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`
                }
              >
                <span className="flex items-center">
                  Restaurant Settings
                </span>
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/menu-management"
                onClick={(e) => handleNavClick(e, '/menu-management')}
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}
                  ${isButtonDisabled('/menu-management') ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`
                }
              >
                <span className="flex items-center">
                  Menu Management
                </span>
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/billing"
                onClick={(e) => handleNavClick(e, '/billing')}
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}
                  ${isButtonDisabled('/billing') ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`
                }
              >
                <span className="flex items-center">
                  Billing
                </span>
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
      <div 
        className={`mt-auto flex items-center p-3 space-x-3 bg-gray-100 rounded-lg transition-colors duration-200
        ${isNavigationInProgress ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-200'}`}
        onClick={handleProfileClick}
      >
        <img src="/avatar.png" alt="Profile" className="w-8 h-8 rounded-full object-cover" />
        <div>
          <p className="font-semibold text-textDark">{getDisplayName()}</p>
          <p className="text-xs text-textMedium">Owner</p>
        </div>
        {isNavigationInProgress && (
          <span className="ml-auto w-2 h-2 bg-gray-500 rounded-full animate-pulse"></span>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
