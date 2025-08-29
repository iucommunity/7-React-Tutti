import React from 'react';
import Button from './Button';

const PaymentGatewayCard = ({ gatewayName, status, onConnect, onManage, isConnected, className }) => {
  return (
    <div className={`bg-cardBg p-6 rounded-2xl shadow-medium hover:shadow-strong transition-all duration-300 transform hover:-translate-y-2 cursor-pointer animate-zoomIn ${className}`}>
      <h3 className="text-2xl font-bold mb-3 text-textDark">{gatewayName}</h3>
      <p className="text-textMedium mb-4">
        Status: <span className={`font-semibold ${isConnected ? 'text-success' : 'text-danger'}`}>{status}</span>
      </p>
      <div className="flex space-x-2">
        {!isConnected && (
          <Button variant="primary" onClick={onConnect}>
            Connect
          </Button>
        )}
        {isConnected && (
          <Button variant="outlineSecondary" onClick={onManage}>
            Manage
          </Button>
        )}
      </div>
    </div>
  );
};

export default PaymentGatewayCard;
