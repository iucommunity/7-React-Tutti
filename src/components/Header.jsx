import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Button from './base/Button';
import { useAuth } from '../contexts/AuthContext';
import { useSubscription } from '../contexts/SubscriptionContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, HelpCircle, Phone, CreditCard, BarChart3, Users, Settings, Zap, Menu, Search, Loader2 } from 'lucide-react';
import SubscriptionStatus from './SubscriptionStatus';
import StripeProvider from './stripe/StripeProvider';
import AIPhoneNumberPaymentForm from './stripe/AIPhoneNumberPaymentForm';
import { AVAILABLE_PHONE_NUMBERS, AI_PHONE_NUMBER_PRICE, getUniqueStates, formatPhoneNumber } from '../config/aiPhoneNumbers';
import { supabase } from '../supabaseClient';

const Header = ({ onMenuToggle, isSidebarOpen }) => {
  const location = useLocation();
  const { signOut, user } = useAuth();
  const { subscription, aiPhone, forceRefreshSubscription } = useSubscription();
  const [showHelpDialog, setShowHelpDialog] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showPhoneSelectionDialog, setShowPhoneSelectionDialog] = useState(false);
  const [showPhonePurchaseDialog, setShowPhonePurchaseDialog] = useState(false);
  const [selectedPhoneNumber, setSelectedPhoneNumber] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [filterState, setFilterState] = useState('all');

  // Debug logging
  useEffect(() => {
    console.log('Header component mounted', { user, aiPhone, subscription });
  }, [user, aiPhone, subscription]);

  const handleLogout = async () => {
    console.log('Logout button clicked');
    try {
      await signOut();
      console.log('Sign out successful');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleGetAINumber = () => {
    // Show phone number selection dialog
    setShowPhoneSelectionDialog(true);
    setFilterState('all');
  };

  const handlePhoneNumberSelect = (phoneNumber) => {
    setSelectedPhoneNumber(phoneNumber);
    setShowPhoneSelectionDialog(false);
    setShowPhonePurchaseDialog(true);
    setPaymentError(null);
    setPaymentSuccess(false);
    
    // Create payment intent for phone number purchase
    createPhoneNumberPaymentIntent(phoneNumber);
  };

  const createPhoneNumberPaymentIntent = async (phoneNumber) => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (!supabaseUrl) {
        throw new Error('Missing Supabase configuration. Please check your environment variables.');
      }
      
      if (!user) {
        throw new Error('User not authenticated. Please log in first.');
      }
      
      // Get the current user's JWT token for authentication
      const { data: { session } } = await supabase.auth.getSession();
      const userToken = session?.access_token;
      
      if (!userToken) {
        throw new Error('User not authenticated. Please log in first.');
      }
      
      // Use the existing create-payment-intent endpoint with a special planId for phone numbers
      const response = await fetch(`${supabaseUrl}/functions/v1/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          planId: `phone_number_${phoneNumber.id}`,
          planName: `AI Phone Number - ${phoneNumber.number}`,
          amount: AI_PHONE_NUMBER_PRICE.amount,
          currency: AI_PHONE_NUMBER_PRICE.currency,
          metadata: {
            type: 'phone_number_purchase',
            phoneNumberId: phoneNumber.id,
            phoneNumber: phoneNumber.number,
            areaCode: phoneNumber.areaCode,
            state: phoneNumber.state
          }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error occurred' }));
        throw new Error(errorData.error || `Failed to create payment intent (${response.status})`);
      }

      const data = await response.json();
      setClientSecret(data.clientSecret);
      
    } catch (err) {
      console.error('Error creating payment intent:', err);
      setPaymentError(err.message || 'Failed to initialize payment. Please try again.');
    }
  };

  const handleClosePhoneSelectionDialog = () => {
    setShowPhoneSelectionDialog(false);
    setFilterState('all');
  };

  const handleClosePhonePurchaseDialog = () => {
    setShowPhonePurchaseDialog(false);
    setSelectedPhoneNumber(null);
    setPaymentError(null);
    setPaymentSuccess(false);
    setIsProcessingPayment(false);
    setClientSecret(null);
  };

  const handlePhonePaymentSuccess = async (paymentIntent, phoneNumber) => {
    setPaymentSuccess(true);
    
    // Refresh subscription context to get the new phone number
    await forceRefreshSubscription();
    
    // Close dialog after showing success message
    setTimeout(() => {
      setShowPhonePurchaseDialog(false);
      setSelectedPhoneNumber(null);
      setPaymentSuccess(false);
      setClientSecret(null);
    }, 2000);
  };

  const handlePhonePaymentError = (error) => {
    setPaymentError(error.message || 'Payment failed. Please try again.');
  };

  const renderHeaderContent = () => {
    const isBillingPage = location.pathname === '/billing';
    
    return (
      <header className="fixed top-0 left-0 right-0 lg:left-64 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 bg-cardBg animate-slideInTop">
        {/* Mobile menu button */}
        <div className="flex items-center space-x-3 lg:hidden">
          <button
            onClick={onMenuToggle}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Search bar - responsive */}
        <div className="flex-1 max-w-md mx-2 sm:mx-4">
          {showSearch || window.innerWidth >= 640 ? (
            <div className="relative">
              <input
                type="text"
                placeholder={isBillingPage ? "Search settings..." : "Search calls, orders, menu..."}
                className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-300 ease-in-out text-sm"
              />
              <Search className="absolute top-1/2 left-3 transform -translate-y-1/2 h-6 w-6 text-gray-400" />
            </div>
          ) : (
            <button
              onClick={() => setShowSearch(true)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Search className="h-6 w-6 text-gray-600" />
            </button>
          )}
        </div>

        {/* Right side actions - responsive */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Subscription status - hidden on mobile */}
          <div className="hidden sm:block">
            <SubscriptionStatus key={`subscription-${subscription?.id || 'none'}-${aiPhone?.minutes || 0}`} />
          </div>
          
          {/* Help button - responsive text */}
          <Button 
            variant="outlineSecondary" 
            className="text-xs sm:text-sm px-2 sm:px-3"
            onClick={() => setShowHelpDialog(true)}
          >
            <span className="hidden sm:inline">Help</span>
            <HelpCircle className="h-4 w-4 sm:hidden" />
          </Button>
          
          {/* Get AI Number button or display phone number - responsive */}
          {!isBillingPage && (
            <>
              {(aiPhone?.phone_number || aiPhone?.number || aiPhone?.phone) ? (
                <div className="flex items-center px-2 sm:px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
                  <Phone className="h-4 w-4 text-green-600 mr-1 sm:mr-2" />
                  <span className="text-xs sm:text-sm font-medium text-green-700">
                    {formatPhoneNumber(aiPhone?.phone_number || aiPhone?.number || aiPhone?.phone)}
                  </span>
                </div>
              ) : (
                <Button 
                  variant="outlinePrimary" 
                  className="text-xs sm:text-sm px-2 sm:px-3"
                  onClick={handleGetAINumber}
                >
                  <span className="hidden sm:inline">📞 Get AI Number</span>
                  <Phone className="h-4 w-4 sm:hidden" />
                </Button>
              )}
            </>
          )}
          
          {/* Logout button - responsive */}
          <button
            onClick={handleLogout}
            className="px-2 sm:px-4 py-2 bg-danger text-white rounded-lg text-xs sm:text-sm font-medium hover:bg-red-700 transition duration-300 ease-in-out"
          >
            <span className="hidden sm:inline">Logout</span>
            <span className="sm:hidden">Exit</span>
          </button>
        </div>
      </header>
    );
  };

  return (
    <>
      <style>{`
        .payment-dialog-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .payment-dialog-scroll::-webkit-scrollbar-track {
          background: #f3f4f6;
          border-radius: 3px;
        }
        .payment-dialog-scroll::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 3px;
        }
        .payment-dialog-scroll::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
      `}</style>
      {renderHeaderContent()}
      
      {/* Phone Number Selection Dialog */}
      <AnimatePresence>
        {showPhoneSelectionDialog && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              {/* Dialog Header */}
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">Choose Your AI Phone Number</h3>
                    <p className="text-blue-100 text-sm mt-1">Select a phone number for your restaurant - ${AI_PHONE_NUMBER_PRICE.displayPrice} one-time</p>
                  </div>
                  <button
                    onClick={handleClosePhoneSelectionDialog}
                    className="text-white hover:text-gray-200 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Filter Section */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <label className="block text-sm font-medium text-gray-700 mb-2">Filter by State:</label>
                <select
                  value={filterState}
                  onChange={(e) => setFilterState(e.target.value)}
                  className="w-full sm:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All States</option>
                  {getUniqueStates().map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              {/* Phone Number List */}
              <div className="overflow-y-auto max-h-[calc(90vh-200px)] p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {AVAILABLE_PHONE_NUMBERS
                    .filter(phone => filterState === 'all' || phone.state === filterState)
                    .map((phone) => (
                      <motion.button
                        key={phone.id}
                        onClick={() => handlePhoneNumberSelect(phone)}
                        className="p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-left group"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <Phone className="w-5 h-5 text-blue-600 mr-2" />
                              <span className="text-lg font-bold text-gray-900">{phone.displayNumber}</span>
                            </div>
                            <div className="text-sm text-gray-600">
                              <div className="flex items-center mb-1">
                                <span className="font-medium">State:</span>
                                <span className="ml-2">{phone.state}</span>
                              </div>
                              <div className="flex items-center">
                                <span className="font-medium">Area Code:</span>
                                <span className="ml-2">{phone.areaCode}</span>
                              </div>
                            </div>
                          </div>
                          <div className="ml-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-medium">
                              Select
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                </div>
                {AVAILABLE_PHONE_NUMBERS.filter(phone => filterState === 'all' || phone.state === filterState).length === 0 && (
                  <div className="text-center py-12">
                    <Phone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No phone numbers available for the selected state.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phone Number Purchase Dialog */}
      <AnimatePresence>
        {showPhonePurchaseDialog && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              {/* Dialog Header */}
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold">Get Your AI Phone Number</h3>
                    <p className="text-blue-100 text-sm">Start receiving orders 24/7</p>
                  </div>
                  <button
                    onClick={handleClosePhonePurchaseDialog}
                    disabled={isProcessingPayment}
                    className="text-white hover:text-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Payment Form */}
              <div 
                className="overflow-y-auto max-h-[calc(90vh-120px)] payment-dialog-scroll"
                style={{
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#d1d5db #f3f4f6'
                }}
              >
                {clientSecret && selectedPhoneNumber ? (
                  <StripeProvider clientSecret={clientSecret}>
                    <div className="p-6">
                      <AIPhoneNumberPaymentForm
                        selectedPhoneNumber={selectedPhoneNumber}
                        onPaymentSuccess={handlePhonePaymentSuccess}
                        onPaymentError={handlePhonePaymentError}
                        isProcessing={isProcessingPayment}
                        setIsProcessing={setIsProcessingPayment}
                      />
                    </div>
                  </StripeProvider>
                ) : (
                  <div className="p-6 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
                    <p className="text-gray-600">
                      {paymentError ? 'Error initializing payment' : 'Initializing payment...'}
                    </p>
                    {paymentError && (
                      <p className="text-red-600 text-sm mt-2">{paymentError}</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help Dialog */}
      <AnimatePresence>
        {showHelpDialog && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              {/* Dialog Header */}
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <HelpCircle className="w-8 h-8 mr-3" />
                    <div>
                      <h3 className="text-2xl font-bold">Help Center</h3>
                      <p className="text-blue-100">Everything you need to know about our platform</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowHelpDialog(false)}
                    className="text-white hover:text-gray-200 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Help Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Getting Started */}
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                        Getting Started
                      </h4>
                      <div className="space-y-3">
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">1. Set Up Your Restaurant</h5>
                          <p className="text-sm text-gray-600 mt-1">Go to Restaurant Settings to add your restaurant information, locations, and service hours.</p>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">2. Manage Your Menu</h5>
                          <p className="text-sm text-gray-600 mt-1">Create food categories and add menu items with prices, descriptions, and ingredients.</p>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">3. Monitor Orders</h5>
                          <p className="text-sm text-gray-600 mt-1">Track your orders, view analytics, and manage customer interactions in the Orders page.</p>
                        </div>
                      </div>
                    </div>

                    {/* Features */}
                    <div>
                      <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Settings className="w-5 h-5 mr-2 text-blue-500" />
                        Key Features
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-start">
                          <Phone className="w-5 h-5 text-green-500 mr-3 mt-0.5" />
                          <div>
                            <h5 className="font-medium text-gray-900">AI Phone Ordering</h5>
                            <p className="text-sm text-gray-600">Our AI handles phone orders 24/7 with natural conversation</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <BarChart3 className="w-5 h-5 text-blue-500 mr-3 mt-0.5" />
                          <div>
                            <h5 className="font-medium text-gray-900">Analytics & Reports</h5>
                            <p className="text-sm text-gray-600">Detailed insights into your restaurant performance</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <Users className="w-5 h-5 text-purple-500 mr-3 mt-0.5" />
                          <div>
                            <h5 className="font-medium text-gray-900">Customer Management</h5>
                            <p className="text-sm text-gray-600">Track customer orders and preferences</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Support & Billing */}
                  <div className="space-y-6">
                    {/* Billing */}
                    <div>
                      <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <CreditCard className="w-5 h-5 mr-2 text-green-500" />
                        Billing & Plans
                      </h4>
                      <div className="space-y-3">
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">Starter Plan - $199/month</h5>
                          <p className="text-sm text-gray-600 mt-1">200 minutes • Recordings kept 24 hours • $1/additional minute</p>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">Professional Plan - $499/month</h5>
                          <p className="text-sm text-gray-600 mt-1">600 minutes • Recordings kept 1 week • $0.90/additional minute</p>
                        </div>
                        <div className="p-4 bg-emerald-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">Enterprise Plan - $799/month</h5>
                          <p className="text-sm text-gray-600 mt-1">1000 minutes • Recordings kept 1 month • $0.80/additional minute</p>
                        </div>
                      </div>
                    </div>

                    {/* Support */}
                    <div>
                      <h4 className="text-xl font-semibold text-gray-900 mb-4">Support</h4>
                      <div className="space-y-3">
                        <div className="p-4 bg-yellow-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">Email Support</h5>
                          <p className="text-sm text-gray-600 mt-1">support@aiorders.com</p>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">Phone Support</h5>
                          <p className="text-sm text-gray-600 mt-1">Available 24/7 for Professional and Enterprise plans</p>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg">
                          <h5 className="font-medium text-gray-900">Documentation</h5>
                          <p className="text-sm text-gray-600 mt-1">Visit our help center for detailed guides and tutorials</p>
                        </div>
                      </div>
                    </div>

                    {/* Quick Tips */}
                    <div>
                      <h4 className="text-xl font-semibold text-gray-900 mb-4">Quick Tips</h4>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start">
                          <span className="text-green-500 mr-2">•</span>
                          Keep your menu updated for better AI accuracy
                        </li>
                        <li className="flex items-start">
                          <span className="text-green-500 mr-2">•</span>
                          Set clear service hours to manage customer expectations
                        </li>
                        <li className="flex items-start">
                          <span className="text-green-500 mr-2">•</span>
                          Review your analytics regularly to optimize operations
                        </li>
                        <li className="flex items-start">
                          <span className="text-green-500 mr-2">•</span>
                          Use the search function to quickly find specific orders or settings
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
