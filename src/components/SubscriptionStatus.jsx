import React, { useState } from 'react';
import { useSubscription } from '../contexts/SubscriptionContext';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';

const SubscriptionStatus = () => {
  const { hasActiveSubscription, actualMinutes, subscriptionPlan, isLoading } = useSubscription();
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
      <div className="relative inline-block">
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
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute top-full mt-2 px-3 py-2 bg-white border border-gray-200 text-gray-800 text-sm rounded-lg shadow-xl z-50 whitespace-nowrap"
            style={{
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              left: '50%',
              marginLeft: '-50%',
              transform: 'translateX(50%)'
            }}
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium">{subscriptionPlan?.name} Plan</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">
              {actualMinutes} minutes remaining
            </div>
            {/* Arrow pointing up */}
            <div 
              className="absolute w-2 h-2 bg-white border-l border-t border-gray-200 rotate-45"
              style={{
                top: '-4px',
                left: '50%',
                transform: 'translateX(-50%)'
              }}
            ></div>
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
