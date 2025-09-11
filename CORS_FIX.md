# 🔧 Fix CORS Error - Edge Function Not Responding

## 🚨 The Problem
The CORS error means your edge function at `https://anoawifcabajshzemzns.supabase.co/functions/v1/create-payment-intent` is not responding properly.

## 🔍 Root Causes & Solutions

### 1. **Edge Function Not Created in Supabase Dashboard**

**Check:** Go to your Supabase project → **Edge Functions**
- Do you see `create-payment-intent` function?
- Is it showing as "Active"?

**Solution:** Create the function using the code from `SUPABASE_EDGE_FUNCTIONS.md`

### 2. **Edge Function Has Syntax Errors**

**Check:** Go to **Edge Functions** → **create-payment-intent** → **Logs**
- Look for any error messages
- Check if the function is failing to start

**Solution:** Copy the exact code from `SUPABASE_EDGE_FUNCTIONS.md` again

### 3. **Missing Environment Variables in Edge Function**

**Check:** Go to **Settings** → **Edge Functions** → **Environment Variables**
- Is `STRIPE_SECRET_KEY` set?
- Is `SUPABASE_SERVICE_ROLE_KEY` set?

**Solution:** Add these environment variables:
```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## 🚀 Step-by-Step Fix

### Step 1: Verify Edge Function Exists
1. Go to your Supabase dashboard
2. Navigate to **Edge Functions**
3. You should see `create-payment-intent` and `process-payment`
4. Both should show as "Active"

### Step 2: Check Function Logs
1. Click on `create-payment-intent` function
2. Go to **Logs** tab
3. Look for any error messages
4. If you see errors, the function has issues

### Step 3: Recreate the Function
If the function doesn't exist or has errors:

1. **Delete the existing function** (if it exists)
2. **Create a new function** named `create-payment-intent`
3. **Copy the exact code** from `SUPABASE_EDGE_FUNCTIONS.md`
4. **Deploy the function**

### Step 4: Set Environment Variables
In **Settings** → **Edge Functions** → **Environment Variables**:
```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Step 5: Test the Function
1. Go to **Edge Functions** → **create-payment-intent**
2. Click **Test** button
3. Use this test payload:
```json
{
  "planId": "test",
  "amount": 1000,
  "currency": "usd"
}
```

## 🔧 Manual Test

Try this in your browser console to test the function directly:

```javascript
// Test the edge function directly
fetch('https://anoawifcabajshzemzns.supabase.co/functions/v1/create-payment-intent', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_ANON_KEY',
  },
  body: JSON.stringify({
    planId: 'test',
    amount: 1000,
    currency: 'usd'
  })
})
.then(response => {
  console.log('Status:', response.status);
  return response.text();
})
.then(data => console.log('Response:', data))
.catch(error => console.error('Error:', error));
```

## 📋 Checklist

- [ ] Edge function `create-payment-intent` exists in Supabase dashboard
- [ ] Edge function shows as "Active"
- [ ] No errors in function logs
- [ ] Environment variables are set in Supabase dashboard
- [ ] Function test passes in Supabase dashboard
- [ ] Manual test in browser console works

## 🎯 Most Likely Solution

The edge function probably doesn't exist or has errors. Follow these steps:

1. **Go to Supabase dashboard**
2. **Create the `create-payment-intent` function**
3. **Copy the exact code** from `SUPABASE_EDGE_FUNCTIONS.md`
4. **Set the environment variables**
5. **Test the function**

Let me know what you see in the Supabase dashboard Edge Functions section!
