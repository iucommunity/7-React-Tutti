import React, { useState, useRef } from 'react';
import { supabase } from '../../supabaseClient.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../../components/base/Alert';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: ''
  });
  const navigate = useNavigate();
  const { refreshAuth } = useAuth();

  const emailInputRef = useRef(null);

  const showAlert = (type, title, message) => {
    setAlert({
      isOpen: true,
      type,
      title,
      message
    });
  };

  const closeAlert = () => {
    setAlert(prev => ({ ...prev, isOpen: false }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    closeAlert();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        showAlert('error', 'Login Failed', error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        console.log('Login successful:', data.user.email);
        showAlert('success', 'Welcome Back!', 'Login successful! Redirecting to your dashboard...');
        
        // Force refresh the auth context and then navigate
        setTimeout(async () => {
          console.log('Refreshing auth context...');
          await refreshAuth();
          console.log('Attempting to navigate to dashboard...');
          navigate('/dashboard');
        }, 1500);
      }
    } catch (error) {
      console.error('Login error:', error);
      showAlert('error', 'Login Error', 'An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider) => {
    setLoading(true);
    closeAlert();
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin + '/dashboard',
      },
    });

    if (error) {
      showAlert('error', 'OAuth Sign In Failed', error.message);
    } else {
      showAlert('info', 'Redirecting...', `Signing you in with ${provider.charAt(0).toUpperCase() + provider.slice(1)}...`);
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (!email) {
      showAlert('warning', 'Email Required', 'Please enter your email address to reset your password.');
      return;
    }
    setLoading(true);
    closeAlert();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/update-password', // You might need a /update-password route
    });

    if (error) {
      showAlert('error', 'Password Reset Failed', error.message);
    } else {
      showAlert('success', 'Check Your Email', 'Password reset email sent! Please check your inbox and follow the instructions.');
    }
    setLoading(false);
  };

  const handleEmailButtonClick = () => {
    emailInputRef.current?.focus();
    emailInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-gray-100">
      {/* Left side content */}
      <div className="hidden lg:flex w-1/2 items-center justify-center p-8 lg:p-12 bg-white">
        <div className="max-w-md space-y-6">
          <div className="flex items-center space-x-2">
            {/* Placeholder for logo */}
            <img src="/logo.png" alt="AI Orders Logo" className="h-12" />
            <h1 className="text-2xl font-bold text-gray-900">AI Orders</h1>
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            AI phone orders for your restaurant
          </h2>
          <p className="text-lg text-gray-500">
            Get an AI phone number that answers calls, takes orders, and updates
            your Square or Stripe automatically.
          </p>
          <ul className="space-y-4">
            <li className="flex items-center space-x-3">
              <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-gray-700">AI answers and routes calls</span>
            </li>
            <li className="flex items-center space-x-3">
              <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-gray-700">Menu synced with your POS</span>
            </li>
            <li className="flex items-center space-x-3">
              <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-gray-700">Real-time dashboard and alerts</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Right side login form */}
      <div className="flex flex-1 items-center justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-md bg-white rounded-lg shadow-md p-6 sm:p-8">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Welcome back</h2>
          </div>

          <div className="space-y-4">
            <button
              onClick={handleEmailButtonClick}
              className="w-full flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              disabled={loading}
            >
              <svg className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
              Continue with Email
            </button>
            <button
              onClick={() => handleOAuthSignIn('google')}
              className="w-full flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              disabled={loading}
            >
              <img src="https://www.svgrepo.com/show/303108/google-icon-logo.svg" alt="Google" className="h-5 w-5 mr-3" />
              Continue with Google
            </button>
            <button
              onClick={() => handleOAuthSignIn('apple')}
              className="w-full flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              disabled={loading}
            >
              <img src="https://www.svgrepo.com/show/303117/apple-logo.svg" alt="Apple" className="h-5 w-5 mr-3" />
              Continue with Apple
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-gray-500">or</span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                id="email"
                ref={emailInputRef}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs text-primary hover:text-indigo-500 focus:outline-none"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                id="password"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              disabled={loading}
            >
              <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10.293 15.707a1 1 0 010-1.414L14.586 10l-4.293-4.293a1 1 0 111.414-1.414l5 5a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0z" clipRule="evenodd" />
                <path fillRule="evenodd" d="M4.293 15.707a1 1 0 010-1.414L8.586 10 4.293 5.707a1 1 0 011.414-1.414l5 5a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              {loading ? 'Loading...' : 'Log In'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            New to AI Orders? {' '}
            <Link to="/signup" className="font-medium text-primary hover:text-indigo-500">
              Create an account
            </Link>
          </div>
        </div>
      </div>

      <Alert
        isOpen={alert.isOpen}
        onClose={closeAlert}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        duration={alert.type === 'success' ? 3000 : 5000}
      />
    </div>
  );
};

export default Login;
