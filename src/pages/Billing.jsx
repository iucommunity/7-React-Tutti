import React, { useState, useEffect, useRef } from 'react';
import Button from '../components/base/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, 
  Star, 
  CreditCard, 
  Shield, 
  Zap, 
  Users, 
  BarChart3,
  X,
  Lock,
  Loader2
} from 'lucide-react';
import StripeProvider from '../components/stripe/StripeProvider';
import PaymentForm from '../components/stripe/PaymentForm';
import { SUBSCRIPTION_PLANS, formatAmount } from '../config/stripe';
import { useSubscription } from '../hooks/useSubscription';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';

const Billing = () => {
  const [isLoading, setIsLoading] = useState(true);
  const isMountedRef = useRef(true);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentIntentId, setPaymentIntentId] = useState(null);
  
  // Use auth and subscription hooks
  const { user } = useAuth();
  const { 
    subscription, 
    isLoading: subscriptionLoading, 
    hasActiveSubscription, 
    subscriptionPlan,
    processPaymentSuccess,
    refreshSubscription 
  } = useSubscription();

  // Initialize component state
  useEffect(() => {
    console.log('Billing component mounting, initializing...');
    isMountedRef.current = true;
    
    return () => {
      console.log('Billing component unmounting, cleaning up...');
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    // Simulate loading billing data
    const timer = setTimeout(() => {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const plans = Object.values(SUBSCRIPTION_PLANS);

  // Test function to debug edge function connection
  const testEdgeFunctionConnection = async () => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    
    console.log('🧪 Testing edge function connection...');
    console.log('URL:', supabaseUrl);
    console.log('User from context:', user?.email);
    
    if (!supabaseUrl) {
      console.error('❌ Missing Supabase URL');
      return;
    }
    
    if (!user) {
      console.error('❌ User not authenticated. Please log in first.');
      return;
    }
    
    // Get the current user's JWT token for authentication
    const { data: { session } } = await supabase.auth.getSession();
    const userToken = session?.access_token;
    
    console.log('User authenticated:', !!userToken);
    console.log('User email:', session?.user?.email);
    
    if (!userToken) {
      console.error('❌ User not authenticated. Please log in first.');
      return;
    }
    
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`, // Use user's JWT token
        },
        body: JSON.stringify({
          planId: 'test',
          amount: 1000,
          currency: 'usd'
        }),
      });
      
      console.log('✅ Connection test response status:', response.status);
      const data = await response.text();
      console.log('Response data:', data);
    } catch (error) {
      console.error('❌ Connection test failed:', error);
    }
  };

  const handleSubscribe = async (plan) => {
    console.log('Starting subscription process for plan:', plan);
    setSelectedPlan(plan);
    setPaymentError(null);
    setPaymentSuccess(false);
    setShowPaymentDialog(true);
    
    // Create payment intent using Supabase Cloud Edge Function
    try {
      console.log('Creating payment intent for plan:', plan.name);
      
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      console.log('Environment check:', {
        supabaseUrl: supabaseUrl ? 'Set' : 'Missing',
        fullUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/create-payment-intent` : 'N/A',
        userEmail: user?.email
      });
      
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
      
      console.log('Calling Supabase Edge Function:', `${supabaseUrl}/functions/v1/create-payment-intent`);
      
      const response = await fetch(`${supabaseUrl}/functions/v1/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`, // Use user's JWT token
        },
        body: JSON.stringify({
          planId: plan.id,
          planName: plan.name,
          amount: plan.amount,
          currency: plan.currency,
        }),
      });

      console.log('Edge function response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error occurred' }));
        console.error('Edge function error:', errorData);
        throw new Error(errorData.error || `Failed to create payment intent (${response.status})`);
      }

      const data = await response.json();
      console.log('Payment intent created successfully:', data);
      
      setClientSecret(data.clientSecret);
      setPaymentIntentId(data.paymentIntentId);
      console.log('Payment intent ready for plan:', plan.name);
      
    } catch (err) {
      console.error('Error creating payment intent:', err);
      setPaymentError(err.message || 'Failed to initialize payment. Please try again.');
    }
  };

  const handleClosePaymentDialog = () => {
    setShowPaymentDialog(false);
    setSelectedPlan(null);
    setPaymentError(null);
    setPaymentSuccess(false);
    setIsProcessingPayment(false);
    setClientSecret(null);
    setPaymentIntentId(null);
  };

  const handlePaymentSuccess = async (paymentIntent) => {
    console.log('Payment succeeded:', paymentIntent);
    
    // Process payment through subscription service
    const result = await processPaymentSuccess(paymentIntent);
    
    if (result.success) {
      setPaymentSuccess(true);
      setTimeout(() => {
        setShowPaymentDialog(false);
        setSelectedPlan(null);
        setPaymentSuccess(false);
        setClientSecret(null);
        // Refresh subscription status
        refreshSubscription();
        // Show success message
        alert(`🎉 Payment successful! Welcome to ${selectedPlan.name} plan! Your subscription is now active.`);
      }, 2000);
    } else {
      setPaymentError(result.error || 'Failed to process subscription');
    }
  };

  const handlePaymentError = (error) => {
    console.error('Payment failed:', error);
    setPaymentError(error.message || 'Payment failed. Please try again.');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto mb-6"></div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Billing Settings</h3>
          <p className="text-gray-500">Fetching your payment configuration...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <style jsx>{`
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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Choose Your Perfect Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Scale your restaurant with AI-powered phone ordering. Start free, upgrade anytime.
          </p>
          
          {/* Debug Button - Remove in production */}
          <button
            onClick={testEdgeFunctionConnection}
            className="mb-4 px-4 py-2 bg-yellow-500 text-white rounded-lg text-sm hover:bg-yellow-600"
          >
            🧪 Test Edge Function Connection
          </button>
          
          {/* Current Subscription Status */}
          {hasActiveSubscription && subscriptionPlan && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center px-6 py-3 bg-green-100 border border-green-200 rounded-full text-green-800"
            >
              <Check className="w-5 h-5 mr-2" />
              <span className="font-medium">Active: {subscriptionPlan.name} Plan</span>
            </motion.div>
          )}
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              className={`relative bg-white rounded-2xl shadow-lg overflow-hidden ${
                plan.popular ? 'ring-2 ring-purple-500 scale-105' : ''
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-center py-2 text-sm font-medium">
                  Most Popular
                </div>
              )}
              
              <div className="p-8">
                {/* Plan Header */}
                <div className="text-center mb-8">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${
                    plan.id === 'beginner' ? 'from-blue-500 to-blue-600' :
                    plan.id === 'professional' ? 'from-purple-500 to-purple-600' :
                    'from-emerald-500 to-emerald-600'
                  } text-white mb-4`}>
                    {plan.id === 'beginner' ? <Users className="w-8 h-8" /> :
                     plan.id === 'professional' ? <Star className="w-8 h-8" /> :
                     <BarChart3 className="w-8 h-8" />}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 mb-6">{plan.description}</p>
                  
                  {/* Price */}
                  <div className="mb-6">
                    <span className="text-5xl font-bold text-gray-900">{formatAmount(plan.amount)}</span>
                    <span className="text-gray-600 ml-2">/{plan.period}</span>
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Subscribe Button */}
                <Button
                  variant={plan.popular ? "primary" : "outlinePrimary"}
                  className="w-full py-3 text-lg font-semibold"
                  onClick={() => handleSubscribe(plan)}
                  disabled={hasActiveSubscription}
                >
                  {hasActiveSubscription ? 'Current Plan' : 
                   plan.popular ? 'Get Started' : 'Choose Plan'}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Features Section */}
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Why Choose Our Platform?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 text-blue-600 mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered</h3>
              <p className="text-gray-600">Advanced AI handles phone orders 24/7 with natural conversation</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-600 mb-4">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Secure & Reliable</h3>
              <p className="text-gray-600">Bank-level security with 99.9% uptime guarantee</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 text-purple-600 mb-4">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Analytics & Insights</h3>
              <p className="text-gray-600">Detailed reports to optimize your restaurant operations</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Payment Dialog */}
      <AnimatePresence>
        {showPaymentDialog && (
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
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Complete Your Subscription</h3>
                    <p className="text-gray-600">You're subscribing to the {selectedPlan?.name} plan</p>
                  </div>
                  <button
                    onClick={handleClosePaymentDialog}
                    disabled={isProcessingPayment}
                    className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                {clientSecret && selectedPlan ? (
                  <StripeProvider clientSecret={clientSecret}>
                    <div className="p-6">
                      <PaymentForm
                        selectedPlan={selectedPlan}
                        onPaymentSuccess={handlePaymentSuccess}
                        onPaymentError={handlePaymentError}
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
      </div>
    </>
  );
};

export default Billing;