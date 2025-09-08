import React from 'react';
import { useLocation } from 'react-router-dom';
import Button from './base/Button';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const location = useLocation();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    console.log('Logout button clicked');
    try {
      await signOut();
      console.log('Sign out successful');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const renderHeaderContent = () => {
    if (location.pathname === '/billing') {
      return (
        <header className="flex items-center justify-between p-4 border-b border-gray-200 bg-cardBg animate-slideInTop">
          <div className="relative flex-1 max-w-md mr-4">
            <input
              type="text"
              placeholder="Search settings..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-300 ease-in-out"
            />
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">🔍</span>
          </div>

          <div className="flex space-x-3 items-center">
            <Button variant="outlineSecondary" className="text-sm">Help</Button>
            <Button variant="primary" className="text-sm">Save Changes</Button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-danger text-white rounded-lg text-sm font-medium hover:bg-red-700 transition duration-300 ease-in-out"
            >
              Logout
            </button>
          </div>
        </header>
      );
    } else {
      return (
        <header className="flex items-center justify-between p-4 border-b border-gray-200 bg-cardBg animate-slideInTop">
          <div className="relative flex-1 max-w-md mr-4">
            <input
              type="text"
              placeholder="Search calls, orders, menu..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-300 ease-in-out"
            />
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">🔍</span>
          </div>

          <div className="flex space-x-3 items-center">
            <Button variant="outlinePrimary" className="text-sm">📞 Get AI Number</Button>
            <Button variant="primary" className="text-sm">+ New Menu Item</Button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-danger text-white rounded-lg text-sm font-medium hover:bg-red-700 transition duration-300 ease-in-out"
            >
              Logout
            </button>
          </div>
        </header>
      );
    }
  };

  return renderHeaderContent();
};

export default Header;
