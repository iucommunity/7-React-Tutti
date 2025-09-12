import { loadStripe } from '@stripe/stripe-js';

// Stripe configuration
export const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_demo_key';

// Initialize Stripe
export const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

// Subscription plans configuration
export const SUBSCRIPTION_PLANS = {
  beginner: {
    id: 'beginner',
    name: 'Beginner',
    price: 29,
    amount: 2900, // in cents
    currency: 'usd',
    period: 'month',
    minutes: 200, // minutes allocated for this plan
    description: 'Perfect for small restaurants getting started',
    features: [
      '200 minutes per month',
      'Basic AI phone ordering',
      'Email support',
      'Basic analytics'
    ],
    popular: false
  },
  professional: {
    id: 'professional',
    name: 'Professional',
    price: 79,
    amount: 7900, // in cents
    currency: 'usd',
    period: 'month',
    minutes: 400, // minutes allocated for this plan
    description: 'Ideal for growing restaurants with multiple locations',
    features: [
      '400 minutes per month',
      'Advanced AI phone ordering',
      'Priority support',
      'Advanced analytics',
      'Multi-location support',
      'Custom integrations'
    ],
    popular: true
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: 199,
    amount: 19900, // in cents
    currency: 'usd',
    period: 'month',
    minutes: 600, // minutes allocated for this plan
    description: 'For large restaurant chains and franchises',
    features: [
      '600 minutes per month',
      'Premium AI phone ordering',
      '24/7 dedicated support',
      'Custom analytics dashboard',
      'Unlimited locations',
      'White-label solution',
      'API access',
      'Custom training'
    ],
    popular: false
  }
};

// Utility functions
export const formatAmount = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount / 100);
};

export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

// Get plan by ID
export const getPlanById = (planId) => {
  return SUBSCRIPTION_PLANS[planId] || null;
};

// Get all plans as array
export const getAllPlans = () => {
  return Object.values(SUBSCRIPTION_PLANS);
};

// Validate Stripe configuration
export const validateStripeConfig = () => {
  const errors = [];
  
  if (!STRIPE_PUBLISHABLE_KEY || STRIPE_PUBLISHABLE_KEY === 'pk_test_demo_key') {
    errors.push('VITE_STRIPE_PUBLISHABLE_KEY is not set or is using demo key');
  }
  
  if (!import.meta.env.VITE_SUPABASE_URL) {
    errors.push('VITE_SUPABASE_URL is not set');
  }
  
  if (!import.meta.env.VITE_SUPABASE_ANON_KEY) {
    errors.push('VITE_SUPABASE_ANON_KEY is not set');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

