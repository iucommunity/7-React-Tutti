import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = () => {
  const { user, restaurantData } = useAuth();

  // Get display name: restaurant name first, then email without domain, then fallback
  const getDisplayName = () => {
    if (restaurantData?.restaurant_name) {
      return restaurantData.restaurant_name;
    }
    if (user?.email) {
      // Remove @gmail.com or any domain from email
      return user.email.split('@')[0];
    }
    return 'User';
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
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}`
                }
              >
                Overview
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/orders"
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}`
                }
              >
                Orders
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/restaurant-settings"
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}`
                }
              >
                Restaurant Settings
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/menu-management"
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}`
                }
              >
                Menu Management
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/billing"
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}`
                }
              >
                Billing
              </NavLink>
            </li>
            <li className="mb-2">
              <NavLink
                to="/support"
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}`
                }
              >
                Support
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
      <div 
        className="mt-auto flex items-center p-3 space-x-3 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors duration-200"
      >
        <img src="/avatar.png" alt="Profile" className="w-8 h-8 rounded-full object-cover" />
        <div>
          <p className="font-semibold text-textDark">{getDisplayName()}</p>
          <p className="text-xs text-textMedium">Owner</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
