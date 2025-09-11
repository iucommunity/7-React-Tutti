# 🔧 Fix Stripe API Key Error

## 🚨 The Problem
The edge function is now working (authentication successful), but it's getting a Stripe API error:
```
"You did not provide an API key. You need to provide your API key in the Authorization header"
```

This means the **Stripe secret key is not set** in your Supabase edge function environment variables.

## 🚀 Solution

### 1. **Go to Supabase Dashboard**
1. Navigate to your Supabase project
2. Go to **Settings** → **Edge Functions**
3. Click on **Environment Variables**

### 2. **Add Stripe Secret Key**
Add this environment variable:
```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
```

**To get your Stripe secret key:**
1. Go to your Stripe dashboard
2. Navigate to **Developers** → **API keys**
3. Copy the **Secret key** (starts with `sk_test_`)

### 3. **Add Service Role Key**
Also make sure you have:
```
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**To get your service role key:**
1. Go to Supabase dashboard
2. Navigate to **Settings** → **API**
3. Copy the **service_role** key (not the anon key)

## 🔍 **Complete Environment Variables List**

In Supabase dashboard → **Settings** → **Edge Functions** → **Environment Variables**, you should have:

```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## 🧪 **Test After Setting Environment Variables**

1. **Set the environment variables** in Supabase dashboard
2. **Wait a few seconds** for the changes to take effect
3. **Click the yellow test button** again
4. **You should now see**:
   - Response status 200 (success)
   - No more Stripe API key errors

## 📋 **Checklist**

- [ ] Edge function `create-payment-intent` exists
- [ ] Edge function shows as "Active"
- [ ] `STRIPE_SECRET_KEY` is set in environment variables
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is set in environment variables
- [ ] Test button returns status 200

## 🎯 **Expected Result**

After setting the environment variables:
- ✅ **Test button works** - no more Stripe API errors
- ✅ **Subscribe button works** - payment dialog opens
- ✅ **Console shows** successful payment intent creation

The authentication is now working perfectly! You just need to set the Stripe secret key in the edge function environment variables. 🚀
