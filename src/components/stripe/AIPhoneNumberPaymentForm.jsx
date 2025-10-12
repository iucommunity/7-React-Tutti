import React, { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { motion } from 'framer-motion';
import { 
  CreditCard, 
  Lock, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Phone
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { AI_PHONE_NUMBER_PRICE } from '../../config/aiPhoneNumbers';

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

const AIPhoneNumberPaymentForm = ({ 
  selectedPhoneNumber,
  onPaymentSuccess, 
  onPaymentError, 
  isProcessing, 
  setIsProcessing 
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

      // Call Supabase Edge Function to process phone number purchase
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

      // Get the current user's JWT token for authentication
      const { data: { session } } = await supabase.auth.getSession();
      const userToken = session?.access_token;

      if (!userToken) {
        throw new Error('User not authenticated. Please log in first.');
      }

      // Use the existing process-payment endpoint with phone number metadata
      const response = await fetch(`${supabaseUrl}/functions/v1/process-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          paymentMethodId: paymentMethod.id,
          planId: `phone_number_${selectedPhoneNumber.id}`,
          amount: AI_PHONE_NUMBER_PRICE.amount,
          currency: AI_PHONE_NUMBER_PRICE.currency,
          metadata: {
            type: 'phone_number_purchase',
            phoneNumberId: selectedPhoneNumber.id,
            phoneNumber: selectedPhoneNumber.number,
            areaCode: selectedPhoneNumber.areaCode,
            state: selectedPhoneNumber.state
          }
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
          onPaymentSuccess(confirmedPaymentIntent, selectedPhoneNumber);
        } else {
          throw new Error('Payment was not successful');
        }
      } else if (paymentIntent.status === 'succeeded') {
        // Payment already succeeded on the server
        setSucceeded(true);
        setProcessing(false);
        setIsProcessing(false);
        onPaymentSuccess(paymentIntent, selectedPhoneNumber);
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
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Purchase Successful!</h3>
        <p className="text-gray-600 mb-4">
          Your AI phone number has been activated.
        </p>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center justify-center mb-2">
            <Phone className="w-5 h-5 text-green-600 mr-2" />
            <p className="text-lg font-semibold text-green-800">
              {selectedPhoneNumber.displayNumber}
            </p>
          </div>
          <p className="text-sm text-green-700">
            Your new AI phone number is now active and ready to receive orders!
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Phone Number Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center mb-1">
              <Phone className="w-5 h-5 text-blue-600 mr-2" />
              <h4 className="font-semibold text-gray-900">AI Phone Number</h4>
            </div>
            <p className="text-lg font-bold text-blue-600">{selectedPhoneNumber.displayNumber}</p>
            <p className="text-sm text-gray-600">{selectedPhoneNumber.state} - Area Code: {selectedPhoneNumber.areaCode}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-gray-900">
              {AI_PHONE_NUMBER_PRICE.displayPrice}
            </div>
            <div className="text-sm text-gray-600">one-time</div>
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h5 className="font-medium text-gray-900 mb-3">What you get:</h5>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
            <span>24/7 AI-powered phone ordering system</span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
            <span>Natural conversation with customers</span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
            <span>Automatic order processing and confirmation</span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
            <span>Integration with your menu and settings</span>
          </li>
        </ul>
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
            Purchase for {AI_PHONE_NUMBER_PRICE.displayPrice}
          </>
        )}
      </button>

      <p className="text-xs text-gray-500 text-center">
        By purchasing, you agree to our Terms of Service and Privacy Policy
      </p>
    </form>
  );
};

export default AIPhoneNumberPaymentForm;

