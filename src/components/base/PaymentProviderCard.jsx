import React from 'react';
import Button from './Button';

const PaymentProviderCard = ({ name, description, status, isConnected, onConnect, className }) => {
  return (
    <div className={`bg-cardBg p-4 rounded-xl shadow-sm flex items-center justify-between ${className}`}>
      <div>
        <h4 className="font-semibold text-textDark">{name}</h4>
        <p className="text-sm text-textMedium">{description}</p>
      </div>
      {isConnected ? (
        <span className="px-3 py-1 text-xs rounded-full bg-success-light text-success">Enabled</span>
      ) : (
        <Button variant="secondary" onClick={onConnect} className="text-xs py-1 px-3">
          Not connected
        </Button>
      )}
    </div>
  );
};

export default PaymentProviderCard;
