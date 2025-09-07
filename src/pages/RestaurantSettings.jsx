import React, { useState } from 'react';
import SettingsCard from '../components/base/SettingsCard';
import InputField from '../components/base/InputField';
import Button from '../components/base/Button';
import ButtonGroup from '../components/base/ButtonGroup';
import AIPhoneNumberDisplay from '../components/base/AIPhoneNumberDisplay';
import PaymentGatewayCard from '../components/base/PaymentGatewayCard';

const RestaurantSettings = () => {
  const [activeTab, setActiveTab] = useState('general');

  const handleSaveProfile = () => {
    alert('Restaurant profile saved!');
  };

  const handleResetProfile = () => {
    alert('Restaurant profile reset!');
  };

  const handleSaveDelivery = () => {
    alert('Delivery settings saved!');
  };

  const handleResetDelivery = () => {
    alert('Delivery settings reset!');
  };

  const handleConnectStripe = () => {
    alert('Connecting to Stripe...');
  };

  const handleManageStripe = () => {
    alert('Managing Stripe connection...');
  };

  const handleConnectSquare = () => {
    alert('Connecting to Square...');
  };

  return (
    <div className="flex flex-col m-6 space-y-6">
      {/* Restaurant Profile Section */}
      <SettingsCard title="Restaurant Profile" className="animate-slideInTop">
        <div className="flex justify-end mb-4">
          <ButtonGroup
            buttons={[
              { id: 'general', label: 'General' },
              { id: 'hours', label: 'Hours' },
              { id: 'delivery', label: 'Delivery' },
            ]}
            active={activeTab}
            onButtonClick={setActiveTab}
            className="shadow-medium"
          />
        </div>

        {activeTab === 'general' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <InputField label="Restaurant Name" id="restaurant-name" defaultValue="Pasta & Co." />
            <InputField label="Opening Hours" id="opening-hours-display" defaultValue="Mon - Thu" readOnly />

            <InputField label="Address" id="address" defaultValue="125 Market St, San Francisco, CA" />
            <InputField label="Timezone" id="timezone-display" defaultValue="PST (UTC-8)" readOnly />

            <InputField label="City" id="city" defaultValue="San Francisco" />
            <InputField label="ZIP Code" id="zip-code" defaultValue="94105" />

            <InputField label="Contact Phone" id="contact-phone" defaultValue="(415) 555-0134" />
            <InputField label="Email" id="email" defaultValue="hello@pastaandco.com" />

            <InputField label="Description" id="description" type="textarea" defaultValue="Cozy neighborhood spot serving handmade pasta and Italian classics." className="md:col-span-2" />
          </div>
        )}

        {activeTab === 'hours' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <InputField label="Timezone" id="hours-timezone" defaultValue="PST (UTC-8)" readOnly />
            <div className="flex items-center space-x-2">
              <InputField id="mon-thu-hours" defaultValue="11:00 - 22:00" readOnly className="flex-1" />
              <Button variant="outlineSecondary" className="text-sm">Edit Hours</Button>
            </div>
            <div className="md:col-span-2"/> {/* Spacer */}
            <InputField label="Fri - Sat" id="fri-sat-hours" defaultValue="11:00 - 23:00" readOnly />
            <InputField label="Sun" id="sun-hours" defaultValue="11:00 - 21:00" readOnly />
          </div>
        )}

        {activeTab === 'delivery' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <div>
              <label className="block text-textDark text-lg font-semibold mb-2">AI Phone Number</label>
              <AIPhoneNumberDisplay phoneNumber="+1 (628) 555-9012" />
              <p className="text-sm text-textMedium mt-2">Use this number for customer inquiries and automated orders.</p>
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-4 mt-6">
          <Button variant="outlineSecondary" onClick={handleResetProfile}>Reset</Button>
          <Button variant="primary" onClick={handleSaveProfile}>Save Profile</Button>
        </div>
      </SettingsCard>

      {/* Delivery & Pickup Section */}
      <SettingsCard title="Delivery & Pickup" description="Define service radius and methods" className="animate-fadeInUp delay-100">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
          <InputField label="Delivery Radius" id="delivery-radius" defaultValue="5 miles" readOnly />
          <InputField label="Delivery Fee" id="delivery-fee" defaultValue="$3.99" readOnly />
          <div className="lg:col-span-1"/>
          <InputField label="Pickup Prep Time" id="pickup-prep-time" defaultValue="10 min" readOnly />
          <InputField label="Delivery Prep Time" id="delivery-prep-time" defaultValue="25 min" readOnly />

          {/* Service Area Map Placeholder */}
          <div className="md:col-span-2 lg:col-span-1 bg-gray-100 rounded-lg h-64 flex items-center justify-center text-textMedium animate-zoomIn">
            Service Area Map Placeholder
          </div>
        </div>
        <div className="flex justify-end space-x-4 mt-6">
          <Button variant="outlineSecondary" onClick={handleResetDelivery}>Reset</Button>
          <Button variant="primary" onClick={handleSaveDelivery}>Save Delivery</Button>
        </div>
      </SettingsCard>

      {/* Payment Integration Section */}
      <SettingsCard title="Payment Integration" description="Connect a gateway to accept orders" className="animate-fadeInUp delay-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PaymentGatewayCard
            gatewayName="Stripe"
            status="Not Connected"
            onConnect={handleConnectStripe}
            isConnected={false}
          />
          <PaymentGatewayCard
            gatewayName="Square"
            status="Not Connected"
            onConnect={handleConnectSquare}
            isConnected={false}
          />
        </div>
      </SettingsCard>
    </div>
  );
};

export default RestaurantSettings;
