import React, { useEffect } from 'react';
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
import StripeProvider from './components/stripe/StripeProvider';

function AppContent() {
  const { user, loading } = useAuth();
  const { fetchDashboardData, fetchOrdersData } = useData();
  const navigate = useNavigate();

  useEffect(() => {
    console.log('App navigation effect - loading:', loading, 'user:', user?.email, 'path:', window.location.pathname);
    
    if (!loading) {
      if (!user) {
        // Only navigate to login if not already there
        if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
          console.log('No user, navigating to login');
          navigate('/login');
        }
      } else {
        // Only navigate to dashboard if not already on a protected route
        const protectedRoutes = ['/dashboard', '/restaurant-settings', '/menu-management', '/orders', '/billing', '/support'];
        const currentPath = window.location.pathname;
        if (currentPath === '/' || currentPath === '/login' || currentPath === '/signup') {
          console.log('User authenticated, navigating to dashboard');
          navigate('/dashboard');
        }
        
        // Preload data for common routes
        if (user?.id) {
          console.log('Preloading data for user:', user.id);
          // Preload dashboard data
          fetchDashboardData(user.id);
          // Preload orders data for today
          const today = new Date();
          const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
          const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
          fetchOrdersData(user.id, { start: startOfDay, end: endOfDay });
        }
      }
    }
  }, [user, loading, navigate]);

  // Additional effect to handle immediate sign out
  useEffect(() => {
    if (!loading && !user && window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
      console.log('Immediate redirect to login due to no user');
      navigate('/login');
    }
  }, [user, loading, navigate]);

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
        <div className="flex flex-col lg:flex-row w-full">
          <Sidebar />
          <main className="flex-1 animate-fadeIn">
            <Header />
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
          <AppContent />
        </DataProvider>
      </AuthProvider>
    </StripeProvider>
  );
}

export default App;
