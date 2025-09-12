import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Home, ShoppingCart, Settings, Menu as MenuIcon, CreditCard, HelpCircle, ChefHat, Sparkles } from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  // Get display name: email without domain, then fallback
  const getDisplayName = () => {
    if (user?.email) {
      // Remove @gmail.com or any domain from email
      return user.email.split('@')[0];
    }
    return 'User';
  };

  const navigationItems = [
    { to: '/dashboard', label: 'Overview', icon: Home, shortLabel: 'Overview' },
    { to: '/orders', label: 'Orders', icon: ShoppingCart, shortLabel: 'Orders' },
    { to: '/restaurant-settings', label: 'Restaurant Settings', icon: Settings, shortLabel: 'Settings' },
    { to: '/menu-management', label: 'Menu Management', icon: MenuIcon, shortLabel: 'Menu' },
    { to: '/billing', label: 'Billing', icon: CreditCard, shortLabel: 'Billing' },
    { to: '/support', label: 'Support', icon: HelpCircle, shortLabel: 'Support' },
  ];

  const sidebarContent = (
    <aside className={`bg-white text-gray-800 shadow-2xl flex flex-col h-full border-r border-gray-200
      ${isOpen ? 'fixed inset-y-0 left-0 z-50 w-72' : 'hidden lg:flex lg:w-64'} 
      lg:relative lg:z-auto`}>
      
      {/* Header Section */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative w-12 h-12 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg group">
              <div className="absolute inset-0 bg-gradient-to-br from-green-400 via-emerald-400 to-teal-400 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <ChefHat className="h-6 w-6 text-white relative z-10" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-lime-400 to-green-500 rounded-full flex items-center justify-center shadow-md">
                <Sparkles className="h-2.5 w-2.5 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Tutti
              </h1>
              <p className="text-xs text-gray-500 font-medium">Restaurant AI</p>
            </div>
          </div>
          {isOpen && (
            <motion.button
              onClick={onClose}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-all duration-200 hover:scale-105"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <X className="h-5 w-5 text-gray-600" />
            </motion.button>
          )}
        </div>
      </div>

      {/* Navigation Section */}
      <div className="flex-1 p-6">
        <nav>
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group flex items-center p-3 rounded-xl font-medium transition-all duration-200 relative overflow-hidden
                      ${isActive 
                        ? 'bg-green-100 text-green-800 shadow-sm border border-green-200' 
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className={`flex items-center justify-center w-8 h-8 rounded-lg mr-3 transition-all duration-200 ${
                          isActive ? 'bg-green-200' : 'bg-gray-100 group-hover:bg-gray-200'
                        }`}>
                          <Icon className={`h-4 w-4 transition-colors duration-200 ${
                            isActive ? 'text-green-700' : 'text-gray-600 group-hover:text-gray-800'
                          }`} />
                        </div>
                        <span className="text-sm font-medium">
                          <span className="hidden sm:inline">{item.label}</span>
                          <span className="sm:hidden">{item.shortLabel}</span>
                        </span>
                        {isActive && (
                          <motion.div
                            className="absolute right-0 top-0 bottom-0 w-1 bg-green-500 rounded-l-full"
                            layoutId="activeIndicator"
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* User Profile Section */}
      <div className="p-6 border-t border-gray-100">
        <motion.div 
          className="flex items-center p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl cursor-pointer hover:from-gray-100 hover:to-gray-200 transition-all duration-200 group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="relative">
            <img 
              src="/avatar.png" 
              alt="Profile" 
              className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-md group-hover:ring-blue-200 transition-all duration-200" 
            />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
          </div>
          <div className="ml-3 min-w-0 flex-1">
            <p className="font-semibold text-gray-900 text-sm truncate">{getDisplayName()}</p>
            <p className="text-xs text-gray-500">Restaurant Owner</p>
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          </div>
        </motion.div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Mobile backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ x: -288, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -288, opacity: 0 }}
            transition={{ 
              type: 'spring', 
              damping: 30, 
              stiffness: 300,
              mass: 0.8,
              opacity: { duration: 0.15, ease: "easeOut" }
            }}
            className="lg:hidden"
          >
            {sidebarContent}
          </motion.div>
        ) : (
          <div className="hidden lg:block h-full">
            {sidebarContent}
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
