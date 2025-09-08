import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const Sidebar = () => {
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState({ name: 'Loading...', role: 'Owner' });

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Try to get restaurant name first
          const { data: restaurantData, error: restaurantError } = await supabase
            .from('restaurants')
            .select('restaurant_name')
            .eq('user_id', user.id)
            .single();

          if (restaurantError || !restaurantData?.restaurant_name) {
            // Fallback to email if no restaurant name
            setUserInfo({ 
              name: user.email || 'User', 
              role: 'Owner' 
            });
          } else {
            setUserInfo({ 
              name: restaurantData.restaurant_name, 
              role: 'Owner' 
            });
          }
        }
      } catch (error) {
        console.error('Error fetching user info:', error);
        setUserInfo({ name: 'User', role: 'Owner' });
      }
    };

    fetchUserInfo();
  }, []);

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
          </ul>
        </nav>
      </div>
      <div className="mt-auto flex items-center p-3 space-x-3 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors duration-200">
        <img src="/avatar.png" alt="Profile" className="w-8 h-8 rounded-full object-cover" />
        <div>
          <p className="font-semibold text-textDark">{userInfo.name}</p>
          <p className="text-xs text-textMedium">{userInfo.role}</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
