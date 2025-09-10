import React, { useState, useEffect, useRef } from 'react';
import SettingsCard from '../components/base/SettingsCard';
import InputField from '../components/base/InputField';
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

const Billing = () => {
  const [isLoading, setIsLoading] = useState(true);
  const isMountedRef = useRef(true);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
    email: ''
  });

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

  const plans = [
    {
      id: 'beginner',
      name: 'Beginner',
      price: 29,
      period: 'month',
      description: 'Perfect for small restaurants getting started',
      icon: <Users className="w-8 h-8" />,
      color: 'from-blue-500 to-blue-600',
      features: [
        'Up to 100 orders/month',
        'Basic AI phone ordering',
        'Email support',
        'Standard analytics',
        '1 restaurant location',
        'Basic menu management'
      ],
      popular: false
    },
    {
      id: 'professional',
      name: 'Professional',
      price: 79,
      period: 'month',
      description: 'Ideal for growing restaurants with multiple locations',
      icon: <Star className="w-8 h-8" />,
      color: 'from-purple-500 to-purple-600',
      features: [
        'Up to 500 orders/month',
        'Advanced AI phone ordering',
        'Priority support',
        'Advanced analytics & reports',
        'Up to 3 restaurant locations',
        'Advanced menu management',
        'Custom integrations',
        '24/7 phone support'
      ],
      popular: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 199,
      period: 'month',
      description: 'For large restaurant chains and franchises',
      icon: <BarChart3 className="w-8 h-8" />,
      color: 'from-emerald-500 to-emerald-600',
      features: [
        'Unlimited orders',
        'Premium AI phone ordering',
        'Dedicated account manager',
        'Custom analytics dashboard',
        'Unlimited locations',
        'White-label solution',
        'API access',
        'Custom integrations',
        '24/7 priority support',
        'SLA guarantee'
      ],
      popular: false
    }
  ];

  const handleSubscribe = (plan) => {
    setSelectedPlan(plan);
    setPaymentError(null);
    setPaymentSuccess(false);
    setShowPaymentDialog(true);
  };

  const handleClosePaymentDialog = () => {
    setShowPaymentDialog(false);
    setSelectedPlan(null);
    setPaymentError(null);
    setPaymentSuccess(false);
    setIsProcessingPayment(false);
    setCardDetails({
      number: '',
      expiry: '',
      cvv: '',
      name: '',
      email: ''
    });
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsProcessingPayment(true);
    setPaymentError(null);
    
    try {
      console.log('Processing Stripe payment for:', selectedPlan, cardDetails);
      
      // Simulate Stripe payment processing steps
      await simulateStripePayment();
      
      // Payment successful
      setPaymentSuccess(true);
      setTimeout(() => {
        setShowPaymentDialog(false);
        setSelectedPlan(null);
        setPaymentSuccess(false);
        setCardDetails({
          number: '',
          expiry: '',
          cvv: '',
          name: '',
          email: ''
        });
        // Show success message
        alert(`🎉 Payment successful! Welcome to ${selectedPlan.name} plan! Your subscription is now active.`);
      }, 2000);
      
    } catch (error) {
      console.error('Payment failed:', error);
      setPaymentError(error.message || 'Payment failed. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const simulateStripePayment = async () => {
    // Simulate Stripe payment processing steps
    const steps = [
      'Validating card details...',
      'Creating payment intent...',
      'Processing payment with Stripe...',
      'Confirming payment...',
      'Activating subscription...'
    ];
    
    for (let i = 0; i < steps.length; i++) {
      console.log(steps[i]);
      await new Promise(resolve => setTimeout(resolve, 800));
    }
    
    // Simulate random payment failures (10% chance)
    if (Math.random() < 0.1) {
      throw new Error('Payment declined. Please check your card details and try again.');
    }
    
    return { success: true, paymentIntentId: 'pi_' + Math.random().toString(36).substr(2, 9) };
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
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Scale your restaurant with AI-powered phone ordering. Start free, upgrade anytime.
          </p>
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
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${plan.color} text-white mb-4`}>
                    {plan.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 mb-6">{plan.description}</p>
                  
                  {/* Price */}
                  <div className="mb-6">
                    <span className="text-5xl font-bold text-gray-900">${plan.price}</span>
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
                >
                  {plan.popular ? 'Get Started' : 'Choose Plan'}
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
                {paymentSuccess ? (
                  <div className="p-6 text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.5 }}
                      className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
                    >
                      <Check className="w-8 h-8 text-green-600" />
                    </motion.div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h3>
                    <p className="text-gray-600 mb-4">Your subscription to {selectedPlan?.name} plan is now active.</p>
                    <div className="bg-green-50 rounded-lg p-4">
                      <p className="text-sm text-green-800">
                        You will receive a confirmation email shortly. Welcome to the {selectedPlan?.name} plan!
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handlePaymentSubmit} className="p-6">
                {/* Plan Summary */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900">{selectedPlan?.name} Plan</h4>
                      <p className="text-sm text-gray-600">Billed monthly</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">${selectedPlan?.price}</div>
                      <div className="text-sm text-gray-600">/month</div>
                    </div>
                  </div>
                </div>

                {/* Payment Error */}
                {paymentError && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center">
                      <X className="w-5 h-5 text-red-500 mr-2" />
                      <p className="text-sm text-red-800">{paymentError}</p>
                    </div>
                  </div>
                )}

                {/* Processing State */}
                {isProcessingPayment && (
                  <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                      <Loader2 className="w-5 h-5 text-blue-500 mr-2 animate-spin" />
                      <p className="text-sm text-blue-800">Processing your payment with Stripe...</p>
                    </div>
                  </div>
                )}

                {/* Payment Method Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Payment Method</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`p-3 rounded-lg border-2 transition-colors ${
                        paymentMethod === 'card' 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <CreditCard className="w-6 h-6 mx-auto mb-1" />
                      <span className="text-sm font-medium">Card</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('paypal')}
                      className={`p-3 rounded-lg border-2 transition-colors ${
                        paymentMethod === 'paypal' 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="w-6 h-6 mx-auto mb-1 bg-blue-600 rounded"></div>
                      <span className="text-sm font-medium">PayPal</span>
                    </button>
                  </div>
                </div>

                {/* Card Type Icons */}
                {paymentMethod === 'card' && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">Supported Cards</label>
                    <div className="flex space-x-3">
                      {/* Visa */}
                      <div className="flex items-center justify-center w-12 h-8 bg-blue-600 rounded text-white text-xs font-bold">
                        VISA
                      </div>
                      {/* Mastercard */}
                      <div className="flex items-center justify-center w-12 h-8 bg-red-600 rounded text-white text-xs font-bold">
                        MC
                      </div>
                      {/* American Express */}
                      <div className="flex items-center justify-center w-12 h-8 bg-blue-500 rounded text-white text-xs font-bold">
                        AMEX
                      </div>
                      {/* Discover */}
                      <div className="flex items-center justify-center w-12 h-8 bg-orange-500 rounded text-white text-xs font-bold">
                        DISC
                      </div>
                      {/* Debit */}
                      <div className="flex items-center justify-center w-12 h-8 bg-gray-600 rounded text-white text-xs font-bold">
                        DEBIT
                      </div>
                    </div>
                  </div>
                )}

                {/* Card Details */}
                {paymentMethod === 'card' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        value={cardDetails.number}
                        onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                        disabled={isProcessingPayment}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                        required
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={cardDetails.expiry}
                          onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                          disabled={isProcessingPayment}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                        <input
                          type="text"
                          placeholder="123"
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                          disabled={isProcessingPayment}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={cardDetails.name}
                        onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                        disabled={isProcessingPayment}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        placeholder="john@restaurant.com"
                        value={cardDetails.email}
                        onChange={(e) => setCardDetails({...cardDetails, email: e.target.value})}
                        disabled={isProcessingPayment}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Security Notice */}
                <div className="flex items-center text-sm text-gray-600 mb-6">
                  <Lock className="w-4 h-4 mr-2" />
                  <span>Your payment information is secure and encrypted</span>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isProcessingPayment}
                  className="w-full py-3 text-lg font-semibold"
                >
                  {isProcessingPayment ? (
                    <div className="flex items-center justify-center">
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing Payment...
                    </div>
                  ) : (
                    `Subscribe Now - $${selectedPlan?.price}/month`
                  )}
                </Button>

                <p className="text-xs text-gray-500 text-center mt-4">
                  By subscribing, you agree to our Terms of Service and Privacy Policy
                </p>
                </form>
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
