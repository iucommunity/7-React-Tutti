import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import RestaurantSettings from './pages/RestaurantSettings.jsx';
import MenuManagement from './pages/MenuManagement.jsx';
import Billing from './pages/Billing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Login from './pages/auth/Login.jsx';
import Signup from './pages/auth/Signup.jsx';
import { supabase } from './supabaseClient.jsx';

function App() {
  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        if (event === 'SIGNED_OUT') {
          navigate('/login');
        } else if (event === 'SIGNED_IN') {
          navigate('/dashboard');
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <div className="flex min-h-screen font-sans text-textDark bg-backgroundLight">
      {!session ? (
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
              <Route path="/billing" element={<Billing />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
