import React from 'react';

const Button = ({ children, onClick, className, variant = 'primary', size = 'md', ...props }) => {
  const baseStyle = "rounded-lg sm:rounded-xl font-semibold transition duration-300 transform hover:scale-105 shadow-sm hover:shadow-md flex items-center justify-center";

  const sizeStyles = {
    sm: "py-1.5 px-3 text-xs sm:text-sm",
    md: "py-2 px-4 sm:px-5 text-sm sm:text-md",
    lg: "py-3 px-6 sm:px-8 text-md sm:text-lg",
  };

  const variants = {
    primary: "bg-primary text-white hover:bg-secondary",
    secondary: "bg-gray-200 text-textMedium hover:bg-gray-300",
    success: "bg-success text-white hover:bg-green-700",
    danger: "bg-danger text-white hover:bg-red-700",
    outlinePrimary: "bg-white text-primary border border-primary hover:bg-gray-50",
    outlineSecondary: "bg-white text-textMedium border border-gray-300 hover:bg-gray-50",
  };

  return (
    <button
      onClick={onClick}
      className={`${baseStyle} ${sizeStyles[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
