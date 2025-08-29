import React from 'react';

const SettingsCard = ({ title, description, children, className }) => {
  return (
    <div className={`bg-cardBg p-6 rounded-2xl shadow-soft animate-fadeInUp ${className}`}>
      {title && (
        <div className="flex items-center mb-4">
          {/* Assuming title might have an icon in the future, for now, just text */}
          <h3 className="text-xl font-bold text-textDark">{title}</h3>
          {description && <p className="ml-auto text-sm text-textMedium">{description}</p>}
        </div>
      )}
      {children}
    </div>
  );
};

export default SettingsCard;
