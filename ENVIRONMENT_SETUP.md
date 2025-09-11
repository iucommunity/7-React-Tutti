# 🔧 Environment Setup for Cloud Edge Functions

## 📋 Required Environment Variables

Create a `.env.local` file in your project root:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

## 🔍 How to Get Your Keys

### Supabase Keys:
1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **API**
3. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`

### Stripe Keys:
1. Go to your Stripe dashboard
2. Navigate to **Developers** → **API keys**
3. Copy:
   - **Publishable key** → `VITE_STRIPE_PUBLISHABLE_KEY`

## 🚀 Edge Function URLs

Your app will automatically call these cloud edge functions:

- **Create Payment Intent**: `${VITE_SUPABASE_URL}/functions/v1/create-payment-intent`
- **Process Payment**: `${VITE_SUPABASE_URL}/functions/v1/process-payment`

## ✅ Testing Checklist

1. **Environment variables set** ✅
2. **Edge functions created in Supabase dashboard** ✅
3. **Edge function environment variables set** ✅
4. **Database table `subscriptions` exists** ✅
5. **Run `npm run dev`** ✅

## 🧪 Test Payment Flow

1. Navigate to Billing page
2. Select a plan
3. Use test card: `4242 4242 4242 4242`
4. Check browser console for logs
5. Check Supabase dashboard for function logs

## 🔍 Debugging

### Check Browser Console:
- Look for "Calling Supabase Edge Function" logs
- Check for any error messages

### Check Supabase Dashboard:
- Go to **Edge Functions** → **Logs**
- Look for function execution logs

### Common Issues:
- **404 errors**: Edge functions not created in dashboard
- **401 errors**: Missing or invalid environment variables
- **500 errors**: Check edge function logs in Supabase dashboard
