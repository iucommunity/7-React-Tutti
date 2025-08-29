import React from 'react';
import { Routes, Route } from 'react-router-dom';
import RestaurantSettings from './components/RestaurantSettings';
import MenuManagement from './components/MenuManagement';
import Billing from './components/Billing';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import Header from './components/Header'; // Import Header component
import Sidebar from './components/Sidebar'; // Import Sidebar component

function App() {
  return (
    <div className="flex min-h-screen font-sans text-textDark">
      <div className="flex flex-col lg:flex-row w-full">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8 lg:p-10 animate-fadeIn bg-backgroundLight">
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
    </div>
  );
}

export default App;
