import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../supabaseClient';

const SubscriptionContext = createContext({});

export const SubscriptionProvider = ({ children }) => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [aiPhone, setAiPhone] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user has an active subscription
  const hasActiveSubscription = () => {
    if (!subscription) {
      return false;
    }
    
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

  // Get actual minutes from ai_phones table
  const getActualMinutes = () => {
    return aiPhone?.minutes || 0;
  };

  // Fetch subscription data
  const fetchSubscription = useCallback(async () => {
    if (!user) {
      setSubscription(null);
      setAiPhone(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Fetch both subscription and ai_phones data in parallel
      const [subscriptionResult, aiPhoneResult] = await Promise.allSettled([
        supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1),
        supabase
          .from('ai_phones')
          .select('*')
          .eq('user_id', user.id)
          .single()
      ]);

      // Handle subscription result
      if (subscriptionResult.status === 'fulfilled') {
        const { data, error: fetchError } = subscriptionResult.value;
        
        if (fetchError) {
          // If it's a permission error or no rows, set subscription to null
          if (fetchError.code === 'PGRST116' || fetchError.message.includes('permission') || fetchError.message.includes('406')) {
            setSubscription(null);
          } else {
            throw fetchError;
          }
        } else {
          // Get the most recent subscription (if any)
          setSubscription(data && data.length > 0 ? data[0] : null);
        }
      } else {
        console.warn('Error fetching subscription:', subscriptionResult.reason);
        setSubscription(null);
      }

      // Handle ai_phones result
      if (aiPhoneResult.status === 'fulfilled') {
        const { data, error: fetchError } = aiPhoneResult.value;
        
        if (fetchError) {
          // If it's a permission error or no rows, set aiPhone to null
          if (fetchError.code === 'PGRST116' || fetchError.message.includes('permission') || fetchError.message.includes('406')) {
            setAiPhone(null);
          } else {
            console.warn('Error fetching ai_phones:', fetchError);
            setAiPhone(null);
          }
        } else {
          setAiPhone(data);
        }
      } else {
        console.warn('Error fetching ai_phones:', aiPhoneResult.reason);
        setAiPhone(null);
      }

    } catch (err) {
      // If there's any error, assume no subscription
      setSubscription(null);
      setAiPhone(null);
      setError(null); // Don't show error for missing subscription
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Process payment success with retry mechanism
  const processPaymentSuccess = useCallback(async (paymentIntent) => {
    try {
      // Retry fetching subscription data until it's updated (max 5 attempts)
      let attempts = 0;
      const maxAttempts = 5;
      
      while (attempts < maxAttempts) {
        // Fetch fresh data directly for both subscription and ai_phones
        const [subscriptionResult, aiPhoneResult] = await Promise.allSettled([
          supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(1),
          supabase
            .from('ai_phones')
            .select('*')
            .eq('user_id', user.id)
            .single()
        ]);

        const subscriptionData = subscriptionResult.status === 'fulfilled' ? subscriptionResult.value.data : null;
        const aiPhoneData = aiPhoneResult.status === 'fulfilled' ? aiPhoneResult.value.data : null;

        if (subscriptionData && subscriptionData.length > 0 && subscriptionData[0]?.subscribed) {
          // Update the state with the fresh data
          setSubscription(subscriptionData[0]);
          setAiPhone(aiPhoneData);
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
  }, [user, fetchSubscription]);

  // Cancel subscription
  const cancelSubscription = useCallback(async () => {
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
  }, [user, fetchSubscription]);

  // Refresh subscription data
  const refreshSubscription = useCallback(async () => {
    await fetchSubscription();
  }, [fetchSubscription]);

  // Force refresh subscription data (for immediate updates)
  const forceRefreshSubscription = useCallback(async () => {
    setIsLoading(true);
    await fetchSubscription();
  }, [fetchSubscription]);

  // Fetch subscription data when user changes
  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const value = useMemo(() => ({
    subscription,
    aiPhone,
    isLoading,
    error,
    hasActiveSubscription: hasActiveSubscription(),
    subscriptionPlan: getSubscriptionPlan(),
    planMinutes: getPlanMinutes(),
    actualMinutes: getActualMinutes(),
    processPaymentSuccess,
    cancelSubscription,
    refreshSubscription,
    forceRefreshSubscription,
    fetchSubscription,
  }), [
    subscription,
    aiPhone,
    isLoading,
    error,
    processPaymentSuccess,
    cancelSubscription,
    refreshSubscription,
    forceRefreshSubscription,
    fetchSubscription
  ]);

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
