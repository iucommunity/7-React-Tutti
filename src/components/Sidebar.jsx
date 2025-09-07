import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();

  return (
    <aside className="w-60 bg-cardBg text-textDark p-6 shadow-medium flex flex-col justify-between rounded-none border-r border-gray-200">
      <div>
        <div className="flex items-center px-2 mb-8">
          <img src="/logo.svg" alt="AI Orders Logo" className="h-8 mr-2" />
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
                Dashboard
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
                to="/payment-integration"
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg text-base font-medium transition-colors duration-200
                  ${isActive ? 'bg-accent text-primary' : 'text-textMedium hover:bg-gray-100'}`
                }
              >
                Payment Integration
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
      <div className="mt-auto flex items-center p-3 space-x-3 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors duration-200" onClick={() => navigate('/profile')}>
        <img src="https://via.placeholder.com/32" alt="Profile" className="w-8 h-8 rounded-full object-cover" />
        <div>
          <p className="font-semibold text-textDark">Alex Nguyen</p>
          <p className="text-xs text-textMedium">Owner</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
