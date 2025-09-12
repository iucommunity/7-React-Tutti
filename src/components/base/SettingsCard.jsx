import React from 'react';

const SettingsCard = ({ title, description, children, className }) => {
  return (
    <div className={`bg-cardBg p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-soft animate-fadeInUp ${className}`}>
      {title && (
        <div className="flex flex-col sm:flex-row sm:items-center mb-4 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-bold text-textDark mb-2 sm:mb-0">{title}</h3>
          {description && (
            <p className="text-xs sm:text-sm text-textMedium sm:ml-auto">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
};

export default SettingsCard;
