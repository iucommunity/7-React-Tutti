import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import RestaurantSettings from './pages/RestaurantSettings.jsx';
import MenuManagement from './pages/MenuManagement.jsx';
import Orders from './pages/Orders.jsx';
import Billing from './pages/Billing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Support from './pages/Support.jsx';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Login from './pages/auth/Login.jsx';
import Signup from './pages/auth/Signup.jsx';
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import { DataProvider, useData } from './contexts/DataContext.jsx';
import { SubscriptionProvider } from './contexts/SubscriptionContext.jsx';
import StripeProvider from './components/stripe/StripeProvider';

function AppContent() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Redirect to login if not already there
        if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
          navigate('/login');
        }
      } else {
        // Redirect to dashboard if on login/signup or root
        const currentPath = window.location.pathname;
        if (currentPath === '/' || currentPath === '/login' || currentPath === '/signup') {
          navigate('/dashboard');
        }
      }
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto mb-6"></div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Application</h3>
          <p className="text-gray-500">Initializing your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen font-sans text-textDark bg-backgroundLight">
      {!user ? (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<Login />} /> {/* Redirect unauthenticated users to login */}
        </Routes>
      ) : (
        <div className="flex flex-col lg:flex-row w-full h-screen">
          <Sidebar 
            isOpen={isSidebarOpen} 
            onClose={() => setIsSidebarOpen(false)} 
          />
          <main className="flex-1 animate-fadeIn lg:ml-0 overflow-auto pt-16 sm:pt-20">
            <Header 
              onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)}
              isSidebarOpen={isSidebarOpen}
            />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/restaurant-settings" element={<RestaurantSettings />} />
              <Route path="/menu-management" element={<MenuManagement />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/support" element={<Support />} />
            </Routes>
          </main>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <StripeProvider>
      <AuthProvider>
        <DataProvider>
          <SubscriptionProvider>
            <AppContent />
          </SubscriptionProvider>
        </DataProvider>
      </AuthProvider>
    </StripeProvider>
  );
}

export default App;
