# 🚀 Supabase Edge Functions - Copy & Paste Ready

## 📋 Setup Instructions

### 1. Create Edge Functions in Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions** section
3. Click **"Create a new function"**
4. Create these two functions:

---

## 🔧 Function 1: `create-payment-intent`

**Function Name:** `create-payment-intent`

**Copy and paste this code:**

```typescript
/// <reference types="https://esm.sh/@supabase/functions-js/src/edge-runtime.d.ts" />

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Stripe from 'https://esm.sh/stripe@14.21.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2023-10-16',
    });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Get user from JWT token
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Invalid authentication');
    }

    // Parse request body
    const { planId, amount, currency } = await req.json();

    if (!planId || !amount || !currency) {
      throw new Error('Missing required fields: planId, amount, currency');
    }

    console.log(`Creating payment intent for user ${user.id}, plan: ${planId}, amount: ${amount}`);

    // Check if user already has a Stripe customer ID
    let { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single();

    let customerId = subscription?.stripe_customer_id;

    // Create Stripe customer if doesn't exist
    if (!customerId) {
      console.log(`Creating new Stripe customer for user ${user.id}`);
      
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          user_id: user.id,
        },
      });

      customerId = customer.id;
      console.log(`Created Stripe customer: ${customerId}`);
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: currency,
      customer: customerId,
      metadata: {
        user_id: user.id,
        plan_id: planId,
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    console.log(`Created payment intent: ${paymentIntent.id}`);

    return new Response(
      JSON.stringify({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error creating payment intent:', error);
    
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to create payment intent' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
```

---

## 🔧 Function 2: `process-payment`

**Function Name:** `process-payment`

**Copy and paste this code:**

```typescript
/// <reference types="https://esm.sh/@supabase/functions-js/src/edge-runtime.d.ts" />

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Stripe from 'https://esm.sh/stripe@14.21.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2023-10-16',
    });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Get user from JWT token
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Invalid authentication');
    }

    // Parse request body
    const { paymentMethodId, planId, amount, currency, metadata } = await req.json();

    if (!paymentMethodId || !planId || !amount || !currency) {
      throw new Error('Missing required fields: paymentMethodId, planId, amount, currency');
    }

    console.log(`Processing payment for user ${user.id}, plan: ${planId}, amount: ${amount}`, metadata || {});

    // Get or create Stripe customer
    let { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single();

    let customerId = subscription?.stripe_customer_id;

    if (!customerId) {
      console.log(`Creating new Stripe customer for user ${user.id}`);
      
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          user_id: user.id,
        },
      });

      customerId = customer.id;
      console.log(`Created Stripe customer: ${customerId}`);
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: currency,
      customer: customerId,
      payment_method: paymentMethodId,
      confirmation_method: 'manual',
      confirm: true,
      metadata: {
        user_id: user.id,
        plan_id: planId,
        ...(metadata || {}),
      },
      return_url: `${req.headers.get('origin')}/billing?payment=success`,
    });

    console.log(`Created payment intent: ${paymentIntent.id}, status: ${paymentIntent.status}`);

    // If payment requires additional action, return the client secret
    if (paymentIntent.status === 'requires_action' || paymentIntent.status === 'requires_source_action') {
      return new Response(
        JSON.stringify({
          clientSecret: paymentIntent.client_secret,
          paymentIntent: {
            id: paymentIntent.id,
            status: paymentIntent.status,
            amount: paymentIntent.amount,
            currency: paymentIntent.currency,
            metadata: paymentIntent.metadata,
          },
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // If payment succeeded, update subscription
    if (paymentIntent.status === 'succeeded') {
      console.log(`Payment succeeded for user ${user.id}, updating subscription`);
      
      // Check if this is a phone number purchase
      const isPhoneNumberPurchase = paymentIntent.metadata.type === 'phone_number_purchase';
      
      if (isPhoneNumberPurchase) {
        // Handle phone number purchase
        console.log(`Phone number purchase for user ${user.id}`);
        
        const phoneNumber = paymentIntent.metadata.phoneNumber;
        
        // Update or create ai_phones record with phone number
        const { data: existingAiPhone, error: aiPhoneFetchError } = await supabase
          .from('ai_phones')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (existingAiPhone) {
          // Update existing ai_phones record
          const { error: updateError } = await supabase
            .from('ai_phones')
            .update({
              phone_number: phoneNumber,
              status: 'active'
            })
            .eq('user_id', user.id);

          if (updateError) {
            console.error('Failed to update ai_phones with phone number:', updateError);
            throw new Error('Payment succeeded but failed to update phone number');
          } else {
            console.log(`Updated ai_phones for user ${user.id} with phone number ${phoneNumber}`);
          }
        } else {
          // Create new ai_phones record
          const { error: createError } = await supabase
            .from('ai_phones')
            .insert({
              user_id: user.id,
              phone_number: phoneNumber,
              status: 'active'
            });

          if (createError) {
            console.error('Failed to create ai_phones record with phone number:', createError);
            throw new Error('Payment succeeded but failed to save phone number');
          } else {
            console.log(`Created ai_phones for user ${user.id} with phone number ${phoneNumber}`);
          }
        }
      } else {
        // Handle subscription plan purchase
        // Get plan information and minutes
        const planId = paymentIntent.metadata.plan_id;
        const planMinutes = {
          beginner: 200,
          professional: 600,
          enterprise: 1000
        };
        const minutes = planMinutes[planId] || 0;

        console.log(`Plan: ${planId}, Minutes: ${minutes}`);

      // Clean up any duplicate records first
      const { data: allSubs, error: fetchAllError } = await supabase
        .from('subscriptions')
        .select('id, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (allSubs && allSubs.length > 1) {
        // Keep only the most recent record, delete others
        const keepId = allSubs[0].id;
        const deleteIds = allSubs.slice(1).map(sub => sub.id);
        
        if (deleteIds.length > 0) {
          const { error: deleteError } = await supabase
            .from('subscriptions')
            .delete()
            .in('id', deleteIds);
          
          if (deleteError) {
            console.error('Error cleaning up duplicate subscriptions:', deleteError);
          } else {
            console.log(`Cleaned up ${deleteIds.length} duplicate subscription records for user ${user.id}`);
          }
        }
      }

      // First try to update existing subscription
      const { data: existingSub, error: fetchError } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (existingSub) {
        // Update existing subscription
        const { error: updateError } = await supabase
          .from('subscriptions')
          .update({
            stripe_customer_id: customerId,
            subscribed: true,
            plan: planId,
          })
          .eq('user_id', user.id);

        if (updateError) {
          console.error('Error updating subscription:', updateError);
          throw new Error('Payment succeeded but failed to update subscription');
        }
      } else {
        // Insert new subscription
        const { error: insertError } = await supabase
          .from('subscriptions')
          .insert({
            user_id: user.id,
            stripe_customer_id: customerId,
            subscribed: true,
            plan: planId,
          });

        if (insertError) {
          console.error('Error inserting subscription:', insertError);
          throw new Error('Payment succeeded but failed to create subscription');
        }
      }

      // Update or create ai_phones record
      const { data: existingAiPhone, error: aiPhoneFetchError } = await supabase
        .from('ai_phones')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (aiPhoneFetchError && aiPhoneFetchError.code !== 'PGRST116') {
        console.warn('Error fetching ai_phones record:', aiPhoneFetchError);
      }

      if (existingAiPhone) {
        // Update existing ai_phones record
        const { error: updateError } = await supabase
          .from('ai_phones')
          .update({
            status: 'active',
            minutes: (existingAiPhone.minutes || 0) + minutes,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id);

        if (updateError) {
          console.warn('Failed to update ai_phones record:', updateError);
        } else {
          console.log(`Updated ai_phones for user ${user.id}, added ${minutes} minutes`);
        }
      } else {
        // Create new ai_phones record
        const { error: createError } = await supabase
          .from('ai_phones')
          .insert({
            user_id: user.id,
            status: 'active',
            minutes: minutes,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (createError) {
          console.warn('Failed to create ai_phones record:', createError);
        } else {
          console.log(`Created ai_phones for user ${user.id} with ${minutes} minutes`);
        }
      }

        console.log(`Subscription updated for user ${user.id}, plan: ${planId}`);
      }
    }

    return new Response(
      JSON.stringify({
        clientSecret: paymentIntent.client_secret,
        paymentIntent: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          metadata: paymentIntent.metadata,
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error processing payment:', error);
    
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to process payment' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
```

---

## 🔑 Environment Variables Setup

### In Supabase Dashboard:

1. Go to **Settings** → **Edge Functions**
2. Add these environment variables:

```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**To get your Service Role Key:**
1. Go to **Settings** → **API**
2. Copy the **service_role** key (not the anon key)

---

## 🧪 Local Development Testing

### 1. Environment Variables (.env.local)

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key

# Stripe Configuration  
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### 2. Test Your Functions

1. **Start your local development server:**
   ```bash
   npm run dev
   ```

2. **Navigate to Billing page**

3. **Select a plan** and click "Choose Plan"

4. **Use test card details:**
   - Card: `4242 4242 4242 4242`
   - Expiry: `12/25`
   - CVV: `123`
   - Name: `John Doe`
   - Email: `john@example.com`

5. **Click "Subscribe Now"**

### 3. Monitor Function Logs

In Supabase Dashboard:
1. Go to **Edge Functions**
2. Click on your function
3. Go to **Logs** tab to see real-time logs

---

## 🔍 Troubleshooting

### Common Issues:

1. **"Failed to create payment intent"**
   - Check if environment variables are set in Supabase
   - Verify Stripe secret key is correct
   - Check function logs in Supabase dashboard

2. **"Invalid authentication"**
   - Ensure user is logged in
   - Check if Supabase auth is working

3. **"Missing required fields"**
   - Check browser console for request payload
   - Verify plan data is being sent correctly

### Debug Steps:

1. **Check Supabase Function Logs** in dashboard
2. **Check browser console** for error messages
3. **Verify environment variables** are set correctly
4. **Test with different card numbers** to isolate issues

---

## 📊 Database Schema

### Required Tables and Columns:

#### `subscriptions` table:
- `id` (primary key)
- `user_id` (foreign key to auth.users)
- `stripe_customer_id` (text)
- `subscribed` (boolean)
- `plan` (text - 'beginner', 'professional', or 'enterprise')
- `created_at` (timestamp)

#### `ai_phones` table:
- `id` (primary key)
- `user_id` (foreign key to auth.users)
- `phone_number` (text) - stores the purchased phone number
- `status` (text) - 'active' or 'inactive'
- `minutes` (integer, optional) - for tracking call minutes

---

## 💰 Pricing Plans

### Starter Plan - $199/month
- 200 minutes of AI phone calls
- Recordings kept for 24 hours
- Additional minutes: $1.00/minute

### Professional Plan - $499/month
- 600 minutes of AI phone calls
- Recordings kept for 1 week
- Additional minutes: $0.90/minute

### Enterprise Plan - $799/month
- 1000 minutes of AI phone calls
- Recordings kept for 1 month
- Additional minutes: $0.80/minute

---

## 🎉 You're Ready!

Your Edge Functions are now ready to use! You can:

- ✅ Develop locally with `npm run dev`
- ✅ Test payments with Stripe test cards
- ✅ Monitor logs in Supabase dashboard
- ✅ No CLI or local deployment needed

The functions will automatically handle:
- Creating Stripe customers
- Processing payments
- Updating your subscriptions table
- Saving purchased phone numbers to ai_phones table
- Error handling and logging

Just copy-paste the code above into your Supabase dashboard Edge Functions and you're good to go! 🚀