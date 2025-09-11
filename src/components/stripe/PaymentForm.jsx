import React, { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { motion } from 'framer-motion';
import { 
  CreditCard, 
  Lock, 
  Loader2, 
  CheckCircle, 
  AlertCircle
} from 'lucide-react';
import { formatAmount } from '../../config/stripe';
import { supabase } from '../../supabaseClient';

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#1f2937',
      fontFamily: 'Inter, system-ui, sans-serif',
      '::placeholder': {
        color: '#9ca3af',
      },
    },
    invalid: {
      color: '#ef4444',
      iconColor: '#ef4444',
    },
  },
  hidePostalCode: true,
};

const PaymentForm = ({ 
  selectedPlan, 
  onPaymentSuccess, 
  onPaymentError, 
  isProcessing, 
  setIsProcessing,
  clientSecret 
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [succeeded, setSucceeded] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);
    setError(null);
    setIsProcessing(true);

    const cardElement = elements.getElement(CardElement);

    try {
      // Create payment method
      const { error: pmError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (pmError) {
        throw new Error(pmError.message);
      }

      // Call Supabase Cloud Edge Function to process payment
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

      // Get the current user's JWT token for authentication
      const { data: { session } } = await supabase.auth.getSession();
      const userToken = session?.access_token;

      if (!userToken) {
        throw new Error('User not authenticated. Please log in first.');
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/process-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          paymentMethodId: paymentMethod.id,
          planId: selectedPlan.id,
          amount: selectedPlan.amount,
          currency: selectedPlan.currency,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error occurred' }));
        throw new Error(errorData.error || `Payment processing failed (${response.status})`);
      }

      const { clientSecret, paymentIntent } = await response.json();

      // Check if payment requires additional action (3D Secure, etc.)
      if (paymentIntent.status === 'requires_action' || paymentIntent.status === 'requires_source_action') {
        // Confirm payment intent with additional action
        const { error: confirmError, paymentIntent: confirmedPaymentIntent } = await stripe.confirmCardPayment(
          clientSecret,
          {
            payment_method: paymentMethod.id,
          }
        );

        if (confirmError) {
          throw new Error(confirmError.message);
        }

        if (confirmedPaymentIntent.status === 'succeeded') {
          setSucceeded(true);
          setProcessing(false);
          setIsProcessing(false);
          onPaymentSuccess(confirmedPaymentIntent);
        } else {
          throw new Error('Payment was not successful');
        }
      } else if (paymentIntent.status === 'succeeded') {
        // Payment already succeeded on the server
        setSucceeded(true);
        setProcessing(false);
        setIsProcessing(false);
        onPaymentSuccess(paymentIntent);
      } else {
        throw new Error(`Payment failed with status: ${paymentIntent.status}`);
      }

    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
      setProcessing(false);
      setIsProcessing(false);
      onPaymentError(err);
    }
  };

  if (succeeded) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center py-8"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h3>
        <p className="text-gray-600 mb-4">
          Your subscription to {selectedPlan.name} plan is now active.
        </p>
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-green-800">
            You will receive a confirmation email shortly. Welcome to the {selectedPlan.name} plan!
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Plan Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-gray-900">{selectedPlan.name} Plan</h4>
            <p className="text-sm text-gray-600">Billed monthly</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              {formatAmount(selectedPlan.amount)}
            </div>
            <div className="text-sm text-gray-600">/month</div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-50 border border-red-200 rounded-lg"
        >
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </motion.div>
      )}

      {/* Card Details */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Card Information
          </label>
          <div className="p-4 border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
            <CardElement options={CARD_ELEMENT_OPTIONS} />
          </div>
        </div>
      </div>

      {/* Supported Cards */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Supported Cards
        </label>
        <div className="flex space-x-3">
          <div className="flex items-center justify-center w-12 h-8 bg-blue-600 rounded text-white text-xs font-bold">
            VISA
          </div>
          <div className="flex items-center justify-center w-12 h-8 bg-red-600 rounded text-white text-xs font-bold">
            MC
          </div>
          <div className="flex items-center justify-center w-12 h-8 bg-blue-500 rounded text-white text-xs font-bold">
            AMEX
          </div>
          <div className="flex items-center justify-center w-12 h-8 bg-orange-500 rounded text-white text-xs font-bold">
            DISC
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="flex items-center text-sm text-gray-600">
        <Lock className="w-4 h-4 mr-2" />
        <span>Your payment information is secure and encrypted</span>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={processing || !stripe}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
      >
        {processing ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5 mr-2" />
            Subscribe Now - {formatAmount(selectedPlan.amount)}/month
          </>
        )}
      </button>

      <p className="text-xs text-gray-500 text-center">
        By subscribing, you agree to our Terms of Service and Privacy Policy
      </p>
    </form>
  );
};

export default PaymentForm;