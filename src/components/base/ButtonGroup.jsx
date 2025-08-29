import React from 'react';

const ButtonGroup = ({ buttons, active, onButtonClick, className }) => {
  return (
    <div className={`inline-flex rounded-xl shadow-sm ${className}`}>
      {buttons.map((button, index) => (
        <button
          key={button.id || index}
          className={`py-2 px-4 text-sm font-medium rounded-xl transition-colors duration-200
            ${active === button.id
              ? 'bg-primary text-white shadow-md'
              : 'bg-gray-200 text-textMedium hover:bg-gray-300'}
            ${index === 0 ? 'rounded-r-none' : ''}
            ${index === buttons.length - 1 ? 'rounded-l-none' : ''}
            ${index > 0 && index < buttons.length - 1 ? 'rounded-none' : ''}`}
          onClick={() => onButtonClick(button.id)}
        >
          {button.label}
        </button>
      ))}
    </div>
  );
};

export default ButtonGroup;
