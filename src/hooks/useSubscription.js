import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';

export const useSubscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user has an active subscription
  const hasActiveSubscription = () => {
    if (!subscription) return false;
    
    return subscription.subscribed === true;
  };

  // Get subscription plan name
  const getSubscriptionPlan = () => {
    if (!hasActiveSubscription()) return null;
    
    return {
      id: subscription.plan || 'unknown',
      name: subscription.plan ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1) : 'Unknown Plan',
      status: 'active'
    };
  };

  // Get minutes allocated for current plan
  const getPlanMinutes = () => {
    if (!subscription?.plan) return 0;
    
    const planMinutes = {
      beginner: 200,
      professional: 400,
      enterprise: 600
    };
    
    return planMinutes[subscription.plan] || 0;
  };

  // Fetch subscription data
  const fetchSubscription = async () => {
    if (!user) {
      setSubscription(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (fetchError) {
        // If it's a permission error or no rows, set subscription to null
        if (fetchError.code === 'PGRST116' || fetchError.message.includes('permission') || fetchError.message.includes('406')) {
          setSubscription(null);
          return;
        }
        throw fetchError;
      }

      // Get the most recent subscription (if any)
      setSubscription(data && data.length > 0 ? data[0] : null);
    } catch (err) {
      // If there's any error, assume no subscription
      setSubscription(null);
      setError(null); // Don't show error for missing subscription
    } finally {
      setIsLoading(false);
    }
  };

  // Process payment success with retry mechanism
  const processPaymentSuccess = async (paymentIntent) => {
    try {
      // Retry fetching subscription data until it's updated (max 5 attempts)
      let attempts = 0;
      const maxAttempts = 5;
      
      while (attempts < maxAttempts) {
        // Fetch fresh data directly
        const { data, error: fetchError } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1);

        if (!fetchError && data && data.length > 0 && data[0]?.subscribed) {
          // Update the state with the fresh data
          setSubscription(data[0]);
          return { success: true };
        }
        
        // Wait 1 second before next attempt
        await new Promise(resolve => setTimeout(resolve, 1000));
        attempts++;
      }
      
      // Final attempt - just refresh normally
      await fetchSubscription();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Cancel subscription
  const cancelSubscription = async () => {
    if (!user) return { success: false, error: 'Not authenticated' };

    try {
      // Update subscription to inactive
      const { error: updateError } = await supabase
        .from('subscriptions')
        .update({
          subscribed: false,
        })
        .eq('user_id', user.id);

      if (updateError) {
        throw updateError;
      }

      // Update ai_phones table to set status to inactive
      const { error: aiPhonesError } = await supabase
        .from('ai_phones')
        .update({
          status: 'inactive'
        })
        .eq('user_id', user.id);

      if (aiPhonesError) {
        console.warn('Failed to update ai_phones status:', aiPhonesError);
        // Don't throw error here as subscription was updated successfully
      }

      // Refresh subscription data
      await fetchSubscription();
      
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Refresh subscription data
  const refreshSubscription = async () => {
    await fetchSubscription();
  };

  // Effect to fetch subscription when user changes
  useEffect(() => {
    fetchSubscription();
  }, [user]);

  return {
    subscription,
    isLoading,
    error,
    hasActiveSubscription: hasActiveSubscription(),
    subscriptionPlan: getSubscriptionPlan(),
    planMinutes: getPlanMinutes(),
    processPaymentSuccess,
    cancelSubscription,
    refreshSubscription,
    fetchSubscription,
  };
};

