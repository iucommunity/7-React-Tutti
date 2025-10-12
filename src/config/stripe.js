import { loadStripe } from '@stripe/stripe-js';

// Stripe configuration
export const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_demo_key';

// Initialize Stripe
export const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

// Subscription plans configuration
export const SUBSCRIPTION_PLANS = {
  beginner: {
    id: 'beginner',
    name: 'Starter Plan',
    price: 199,
    amount: 19900, // in cents
    currency: 'usd',
    period: 'monthly',
    minutes: 200, // minutes allocated for this plan
    recordingRetention: '24 hours',
    recordingRetentionDays: 1,
    additionalMinuteRate: 100, // $1.00 per minute in cents
    description: 'Perfect for small restaurants getting started',
    features: [
      '200 minutes of AI phone calls',
      'Recordings kept for 24 hours',
      'Additional minutes at $1.00/min',
      'Basic AI phone ordering',
      'Email support',
      'Basic analytics'
    ],
    popular: false
  },
  professional: {
    id: 'professional',
    name: 'Professional Plan',
    price: 499,
    amount: 49900, // in cents
    currency: 'usd',
    period: 'monthly',
    minutes: 600, // minutes allocated for this plan
    recordingRetention: '1 week',
    recordingRetentionDays: 7,
    additionalMinuteRate: 90, // $0.90 per minute in cents
    description: 'Ideal for growing restaurants with multiple locations',
    features: [
      '600 minutes of AI phone calls',
      'Recordings kept for 1 week',
      'Additional minutes at $0.90/min',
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
    name: 'Enterprise Plan',
    price: 799,
    amount: 79900, // in cents
    currency: 'usd',
    period: 'monthly',
    minutes: 1000, // minutes allocated for this plan
    recordingRetention: '1 month',
    recordingRetentionDays: 30,
    additionalMinuteRate: 80, // $0.80 per minute in cents
    description: 'For large restaurant chains and franchises',
    features: [
      '1000 minutes of AI phone calls',
      'Recordings kept for 1 month',
      'Additional minutes at $0.80/min',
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

// Format additional minute rate
export const formatAdditionalMinuteRate = (rateInCents) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rateInCents / 100);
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

