import React from 'react';
import { useLocation } from 'react-router-dom';
import Button from './base/Button';

const Header = () => {
  const location = useLocation();

  const renderHeaderContent = () => {
    if (location.pathname === '/billing') {
      return (
        <header className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200 animate-slideInTop">
          {/* Search Settings Bar */}
          <div className="relative flex-1 max-w-md mr-4">
            <input
              type="text"
              placeholder="Search settings..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition duration-300 ease-in-out"
            />
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">🔍</span>
          </div>

          {/* Header Buttons for Billing */}
          <div className="flex space-x-4">
            <Button variant="outlineSecondary" className="text-sm">Help</Button>
            <Button variant="primary" className="text-sm">Save Changes</Button>
          </div>
        </header>
      );
    } else {
      // Default header for Dashboard and other pages
      return (
        <header className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200 animate-slideInTop">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md mr-4">
            <input
              type="text"
              placeholder="Search calls, orders, menu..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition duration-300 ease-in-out"
            />
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">🔍</span>
          </div>

          {/* Header Buttons for Dashboard */}
          <div className="flex space-x-4">
            <Button variant="outlinePrimary" className="text-sm">📞 Get AI Number</Button>
            <Button variant="primary" className="text-sm">+ New Menu Item</Button>
          </div>
        </header>
      );
    }
  };

  return renderHeaderContent();
};

export default Header;
