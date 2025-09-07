import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import RestaurantSettings from './components/RestaurantSettings';
import MenuManagement from './components/MenuManagement';
import Billing from './components/Billing';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Login from './components/Auth/Login.jsx';
import Signup from './components/Auth/Signup.jsx';
import { supabase } from './supabaseClient.jsx';

function App() {
  // console.log("App component is rendering..."); // Temporary debug log
  // console.log("Supabase URL from env:", import.meta.env.VITE_SUPABASE_URL);
  // console.log("Supabase Anon Key from env:", import.meta.env.VITE_SUPABASE_ANON_KEY);
  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Temporary fetch test to check connectivity to Supabase URL
    // const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    // if (supabaseUrl) {
    //   fetch(supabaseUrl)
    //     .then(response => {
    //       if (response.ok) {
    //         console.log("Supabase base URL is reachable!");
    //       } else {
    //         console.error("Supabase base URL reachable, but returned status:", response.status, response.statusText);
    //       }
    //     })
    //     .catch(error => console.error("Error reaching Supabase base URL:", error));
    // }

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
          <main className="flex-1 p-6 lg:p-8 animate-fadeIn">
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
