# 🔧 Troubleshooting "Failed to fetch" Error

## 🚨 Common Causes & Solutions

### 1. **Edge Functions Not Created in Supabase Dashboard**

**Check:** Go to your Supabase project → **Edge Functions**
- Do you see `create-payment-intent` and `process-payment` functions?
- Are they showing as "Active"?

**Solution:** Create the functions using the code from `SUPABASE_EDGE_FUNCTIONS.md`

### 2. **Environment Variables Not Set in Supabase**

**Check:** Go to **Settings** → **Edge Functions** → **Environment Variables**
- Is `STRIPE_SECRET_KEY` set?
- Is `SUPABASE_SERVICE_ROLE_KEY` set?

**Solution:** Add these environment variables:
```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. **Wrong Supabase URL in .env.local**

**Check:** Your `.env.local` file
```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
```

**Solution:** Make sure the URL is correct (no trailing slash)

### 4. **CORS Issues**

**Check:** Browser console for CORS errors

**Solution:** The edge functions include CORS headers, but make sure they're deployed correctly

## 🔍 Step-by-Step Debugging

### Step 1: Verify Environment Variables
```bash
# Check your .env.local file
cat .env.local
```

Should contain:
```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
```

### Step 2: Test Edge Function URLs Manually

Open browser console and run:
```javascript
// Test if your Supabase URL is correct
const supabaseUrl = 'https://your-project-ref.supabase.co';
console.log('Testing URL:', supabaseUrl);

// Test the edge function endpoint
fetch(`${supabaseUrl}/functions/v1/create-payment-intent`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${your_anon_key}`,
  },
  body: JSON.stringify({
    planId: 'test',
    amount: 1000,
    currency: 'usd'
  })
})
.then(response => {
  console.log('Response status:', response.status);
  return response.text();
})
.then(data => console.log('Response:', data))
.catch(error => console.error('Error:', error));
```

### Step 3: Check Supabase Dashboard

1. **Go to Edge Functions**
2. **Click on your function**
3. **Check the Logs tab**
4. **Look for any error messages**

### Step 4: Verify Database Table

Make sure your `subscriptions` table exists:
```sql
-- Check if table exists
SELECT * FROM subscriptions LIMIT 1;
```

## 🚀 Quick Fix Checklist

- [ ] Edge functions created in Supabase dashboard
- [ ] Environment variables set in Supabase dashboard
- [ ] `.env.local` file has correct values
- [ ] Database `subscriptions` table exists
- [ ] Restart your dev server after changing `.env.local`

## 🔧 Manual Test

Try this in your browser console to test the connection:

```javascript
// Replace with your actual values
const SUPABASE_URL = 'https://your-project-ref.supabase.co';
const SUPABASE_KEY = 'your_anon_key';

fetch(`${SUPABASE_URL}/functions/v1/create-payment-intent`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${SUPABASE_KEY}`,
  },
  body: JSON.stringify({
    planId: 'test',
    amount: 1000,
    currency: 'usd'
  })
})
.then(response => {
  console.log('Status:', response.status);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
})
.then(data => console.log('Success:', data))
.catch(error => console.error('Error:', error));
```

## 📞 Still Having Issues?

1. **Check Supabase Status**: https://status.supabase.com/
2. **Verify Project URL**: Make sure it's the correct project
3. **Check Function Logs**: Look for specific error messages
4. **Test with curl**: Use the manual test above

Let me know what you see in the browser console and Supabase function logs!
