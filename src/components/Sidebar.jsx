import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();

  return (
    <aside className="w-72 bg-gradient-to-br from-primary to-secondary text-white p-8 shadow-strong flex flex-col justify-between rounded-r-2xl animate-slideInLeft">
      <div>
        <div className="flex items-center mb-10">
          <span className="text-3xl font-extrabold">AI Order</span>
        </div>
        <nav>
          <ul>
            <li className="mb-4">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `flex items-center p-4 rounded-xl text-lg font-medium transition-all duration-300 transform hover:scale-105 hover:bg-secondary hover:shadow-medium
                  ${isActive ? 'bg-cardBg text-primary shadow-medium translate-x-2' : 'text-white'}`
                }
              >
                Dashboard
              </NavLink>
            </li>
            <li className="mb-4">
              <NavLink
                to="/restaurant-settings"
                className={({ isActive }) =>
                  `flex items-center p-4 rounded-xl text-lg font-medium transition-all duration-300 transform hover:scale-105 hover:bg-secondary hover:shadow-medium
                  ${isActive ? 'bg-cardBg text-primary shadow-medium translate-x-2' : 'text-white'}`
                }
              >
                Restaurant Settings
              </NavLink>
            </li>
            <li className="mb-4">
              <NavLink
                to="/menu-management"
                className={({ isActive }) =>
                  `flex items-center p-4 rounded-xl text-lg font-medium transition-all duration-300 transform hover:scale-105 hover:bg-secondary hover:shadow-medium
                  ${isActive ? 'bg-cardBg text-primary shadow-medium translate-x-2' : 'text-white'}`
                }
              >
                Menu Management
              </NavLink>
            </li>
            <li className="mb-4">
              <NavLink
                to="/billing"
                className={({ isActive }) =>
                  `flex items-center p-4 rounded-xl text-lg font-medium transition-all duration-300 transform hover:scale-105 hover:bg-secondary hover:shadow-medium
                  ${isActive ? 'bg-cardBg text-primary shadow-medium translate-x-2' : 'text-white'}`
                }
              >
                Billing
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
      <div className="mt-auto flex items-center p-4 space-x-3 bg-white bg-opacity-20 rounded-xl cursor-pointer hover:bg-opacity-30 transition-colors duration-200" onClick={() => navigate('/profile')}>
        <img src="https://via.placeholder.com/40" alt="Profile" className="w-10 h-10 rounded-full object-cover" />
        <div>
          <p className="font-semibold text-white">Alex Nguyen</p>
          <p className="text-sm text-gray-200">Owner</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
