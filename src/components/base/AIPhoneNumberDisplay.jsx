import React from 'react';
import Button from './Button';

const AIPhoneNumberDisplay = ({ phoneNumber, className }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(phoneNumber);
    alert('Phone number copied!');
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <span className="text-textDark font-semibold text-lg">{phoneNumber}</span>
      <Button variant="outlineSecondary" onClick={handleCopy} className="px-3 py-1 text-sm">
        Copy
      </Button>
      <Button variant="outlineSecondary" className="px-3 py-1 text-sm">
        Configure
      </Button>
    </div>
  );
};

export default AIPhoneNumberDisplay;
