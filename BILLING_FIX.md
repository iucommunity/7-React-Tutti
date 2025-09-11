# 🔧 Fix Billing.jsx Authentication

## 🚨 The Problem
You're right! The `AuthContext` already has the user info, but we need to get the JWT token for the edge function calls.

## 🚀 Quick Fix

### 1. **Add imports** at the top of `Billing.jsx`:

```javascript
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
```

### 2. **Add useAuth hook** in your component:

```javascript
const Billing = () => {
  // Add this line after your existing hooks
  const { user } = useAuth();
  
  // ... rest of your existing code
```

### 3. **Update the `handleSubscribe` function**:

Replace the authentication part:
```javascript
// OLD CODE - Remove this:
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// NEW CODE - Replace with this:
// Get the current user's JWT token for authentication
const { data: { session } } = await supabase.auth.getSession();
const userToken = session?.access_token;

if (!userToken) {
  throw new Error('User not authenticated. Please log in first.');
}

// And update the Authorization header:
'Authorization': `Bearer ${userToken}`, // Use user's JWT token instead of supabaseKey
```

### 4. **Update the `testEdgeFunctionConnection` function** the same way:

Replace:
```javascript
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
// ...
'Authorization': `Bearer ${supabaseKey}`,
```

With:
```javascript
// Get the current user's JWT token for authentication
const { data: { session } } = await supabase.auth.getSession();
const userToken = session?.access_token;

if (!userToken) {
  console.error('❌ User not authenticated. Please log in first.');
  return;
}

// ...
'Authorization': `Bearer ${userToken}`,
```

## ✅ **Complete Updated Imports Section:**

```javascript
import React, { useState, useEffect, useRef } from 'react';
import Button from '../components/base/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, 
  Star, 
  CreditCard, 
  Shield, 
  Zap, 
  Users, 
  BarChart3,
  X,
  Lock,
  Loader2
} from 'lucide-react';
import StripeProvider from '../components/stripe/StripeProvider';
import PaymentForm from '../components/stripe/PaymentForm';
import { SUBSCRIPTION_PLANS, formatAmount } from '../config/stripe';
import { useSubscription } from '../hooks/useSubscription';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
```

## 🧪 **Test the Fix:**

1. **Make sure you're logged in**
2. **Click the yellow test button**
3. **You should see**:
   - "User authenticated: true"
   - "User email: your-email@example.com"
   - Response status 200 (success)

## 🎯 **Why This Works:**

- ✅ **Uses AuthContext** - Leverages your existing auth system
- ✅ **Gets JWT token** - Uses `supabase.auth.getSession()` to get the token
- ✅ **Proper authentication** - Edge function receives the user's JWT token
- ✅ **No duplicate auth calls** - Uses the user from context, just gets the token when needed

The key is that the `AuthContext` gives us the user info, but we still need to get the JWT token from the session for the edge function calls! 🎯
