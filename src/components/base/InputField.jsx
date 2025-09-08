import React from 'react';

const InputField = ({ label, type = 'text', id, name, defaultValue, value, placeholder, rows, readOnly, className, onChange }) => {
  return (
    <div className="mb-5">
      {label && <label htmlFor={id} className="block text-textDark text-lg font-semibold mb-2">{label}</label>}
      {type === 'textarea' ? (
        <textarea
          id={id}
          name={name}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          rows={rows || 3}
          readOnly={readOnly}
          onChange={onChange}
          className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-300 ease-in-out transform focus:scale-101 ${readOnly ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`}
        ></textarea>
      ) : (
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          readOnly={readOnly}
          onChange={onChange}
          className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-300 ease-in-out transform focus:scale-101 ${readOnly ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`}
        />
      )}
    </div>
  );
};

export default InputField;
