import React, { useState } from 'react';
import { useSubscription } from '../hooks/useSubscription';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';

const SubscriptionStatus = () => {
  const { hasActiveSubscription, daysUntilExpiration, isLoading } = useSubscription();
  const [showTooltip, setShowTooltip] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-100 rounded-full">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
        <span className="text-sm text-gray-600">Loading...</span>
      </div>
    );
  }

  if (hasActiveSubscription) {
    return (
      <div className="relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center space-x-2 px-3 py-1.5 bg-green-100 text-green-800 rounded-full"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <CheckCircle className="w-4 h-4" />
          <span className="text-sm font-medium">Subscribed</span>
        </motion.div>
        
        {/* Tooltip */}
        {showTooltip && daysUntilExpiration !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full inset-x-0 mx-auto mt-1 px-2 py-1 bg-gray-900 text-white text-xs rounded shadow-lg z-50 whitespace-nowrap w-fit"
          >
            {daysUntilExpiration > 0 
              ? `${daysUntilExpiration} day${daysUntilExpiration === 1 ? '' : 's'} remaining`
              : 'Subscription expired'
            }
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center space-x-2 px-3 py-1.5 bg-red-100 text-red-800 rounded-full"
    >
      <XCircle className="w-4 h-4" />
      <span className="text-sm font-medium">Not Subscribed</span>
    </motion.div>
  );
};

export default SubscriptionStatus;
