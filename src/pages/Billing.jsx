import React, { useState, useEffect } from 'react';
import SettingsCard from '../components/base/SettingsCard';
import InputField from '../components/base/InputField';
import Button from '../components/base/Button';
import PaymentProviderCard from '../components/base/PaymentProviderCard';
import { motion } from 'framer-motion';

const Billing = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [stripeStatus, setStripeStatus] = useState('Not connected');
  const [squareStatus, setSquareStatus] = useState('Not connected');
  const [adyenStatus, setAdyenStatus] = useState('Not connected');
  const [cashOnPickupStatus, setCashOnPickupStatus] = useState('Enabled');

  useEffect(() => {
    // Simulate loading billing data
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleConnectStripe = () => setStripeStatus('Connecting...');
  const handleConnectSquare = () => setSquareStatus('Connecting...');
  const handleConnectAdyen = () => setAdyenStatus('Connecting...');

  const handleSaveStripe = () => alert('Stripe settings saved!');
  const handleSyncAccounts = () => alert('Accounts synced!');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto mb-6"></div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Billing Settings</h3>
          <p className="text-gray-500">Fetching your payment configuration...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex m-6 flex-col space-y-6">
      {/* Top Section: Payment Integration Overview and Connect Stripe */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Card: Payment Integration List */}
        <SettingsCard title="Payment Integration" className="animate-slideInLeft" description="Connect a provider to accept phone orders">
          <InputField placeholder="Find provider..." className="mb-4" />
          <div className="space-y-4">
            <PaymentProviderCard
              name="Stripe"
              description="Recommended • Global coverage"
              status={stripeStatus}
              isConnected={stripeStatus === 'Connected'}
              onConnect={handleConnectStripe}
            />
            <PaymentProviderCard
              name="Square"
              description="POS friendly • North America"
              status={squareStatus}
              isConnected={squareStatus === 'Connected'}
              onConnect={handleConnectSquare}
            />
            <PaymentProviderCard
              name="Adyen"
              description="Enterprise • Multi-currency"
              status={adyenStatus}
              isConnected={adyenStatus === 'Connected'}
              onConnect={handleConnectAdyen}
            />
            <PaymentProviderCard
              name="Cash on Pickup"
              description="Simple • No fees"
              status={cashOnPickupStatus}
              isConnected={cashOnPickupStatus === 'Enabled'}
            />
          </div>
        </SettingsCard>

        {/* Right Card: Connect Stripe Form */}
        <SettingsCard title="Connect Stripe" className="animate-slideInRight">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <InputField label="Status" id="stripe-status" defaultValue="Not connected" readOnly />
            <InputField label="Account Email" id="account-email" defaultValue="owner@bistro.com" />
            <InputField label="Business Name" id="business-name" defaultValue="Urban Bistro" />
            <InputField label="Currency" id="currency" defaultValue="USD ($" />
            <InputField label="Payout Schedule" id="payout-schedule" defaultValue="Daily" />
            <div className="md:col-span-2">
              <p className="block text-textDark text-lg font-semibold mb-2">Webhook & API</p>
              <InputField label="Publishable Key" id="publishable-key" defaultValue="pk_live_***************" />
              <InputField label="Secret Key" id="secret-key" defaultValue="sk_live_***************" />
              <InputField label="Webhook URL" id="webhook-url" defaultValue="https://aiorders.app/api/stripe/webhook" />
              <InputField label="Webhook Secret" id="webhook-secret" defaultValue="whsec_***************" />
            </div>
            <InputField label="Test Mode" id="test-mode" defaultValue="Disabled" />
            <InputField label="SCA/3DS" id="sca-3ds" defaultValue="Auto" />
          </div>
          <div className="flex justify-end space-x-4 mt-6">
            <Button variant="outlineSecondary">Connect with Stripe</Button>
            <Button variant="outlineSecondary" onClick={handleSyncAccounts}>Sync Accounts</Button>
            <Button variant="primary" onClick={handleSaveStripe}>Save & Enable</Button>
          </div>
        </SettingsCard>
      </div>

      {/* Bottom Section: Order Payment Rules and Recent Payouts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Card: Order Payment Rules */}
        <SettingsCard title="Order Payment Rules" description="Define how callers pay" className="animate-fadeInUp delay-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <InputField label="Checkout Settings" id="checkout-settings" defaultValue="Require Prepayment" readOnly />
            <InputField label="Tips" id="tips" defaultValue="Enabled (15/18/22%)" readOnly />
            <InputField label="Tax Rate" id="tax-rate" defaultValue="8.75%" readOnly />
            <InputField label="Service Fee" id="service-fee" defaultValue="$0.50/order" readOnly />
            <InputField label="Accepted Methods" id="accepted-methods" defaultValue="Card, Apple Pay, Google Pay" className="md:col-span-2" />
          </div>
        </SettingsCard>

        {/* Right Card: Recent Payouts */}
        <SettingsCard title="Recent Payouts" className="animate-fadeInUp delay-200">
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-xl shadow-sm flex items-center justify-between">
              <div>
                <p className="font-semibold text-textDark">Aug 24 Payout</p>
                <p className="text-sm text-textMedium">$1,240.32 • 32 orders</p>
              </div>
              <span className="px-3 py-1 text-xs rounded-full bg-success-light text-success">Paid</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl shadow-sm flex items-center justify-between">
              <div>
                <p className="font-semibold text-textDark">Aug 23 Payout</p>
                <p className="text-sm text-textMedium">$980.16 • 28 orders</p>
              </div>
              <span className="px-3 py-1 text-xs rounded-full bg-success-light text-success">Paid</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl shadow-sm flex items-center justify-between">
              <div>
                <p className="font-semibold text-textDark">Aug 22 Payout</p>
                <p className="text-sm text-textMedium">$1,110.04 • 30 orders</p>
              </div>
              <span className="px-3 py-1 text-xs rounded-full bg-success-light text-success">Paid</span>
            </div>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default Billing;
