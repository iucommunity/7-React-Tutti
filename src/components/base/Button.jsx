import React from 'react';

const Button = ({ children, onClick, className, variant = 'primary', ...props }) => {
  const baseStyle = "py-2 px-5 rounded-xl text-md font-semibold transition duration-300 transform hover:scale-105 shadow-sm hover:shadow-md flex items-center justify-center";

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
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
