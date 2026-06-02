import React from 'react';

const Input = ({
  label,
  id,
  error,
  hint,
  className = '',
  containerClassName = '',
  ...props
}) => (
  <div className={`space-y-1.5 ${containerClassName}`}>
    {label && (
      <label htmlFor={id} className="block text-sm font-semibold text-gray-800">
        {label}
      </label>
    )}
    {hint && <p className="text-xs text-accent-gray-dark">{hint}</p>}
    <input
      id={id}
      className={`w-full px-4 py-3 rounded-xl border-2 bg-white/90 text-gray-900 placeholder:text-gray-400 transition-colors duration-200 focus:border-primary-orange focus:bg-white focus:ring-0 ${
        error ? 'border-risk-high bg-red-50/50' : 'border-primary-gold/50 hover:border-primary-orange/50'
      } ${className}`}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      {...props}
    />
    {error && (
      <p id={`${id}-error`} className="text-sm text-risk-high font-medium" role="alert">
        {error}
      </p>
    )}
  </div>
);

export const TextArea = ({ label, id, error, hint, className = '', ...props }) => (
  <div className="space-y-1.5">
    {label && (
      <label htmlFor={id} className="block text-sm font-semibold text-gray-800">
        {label}
      </label>
    )}
    {hint && <p className="text-xs text-accent-gray-dark">{hint}</p>}
    <textarea
      id={id}
      className={`w-full px-4 py-3 rounded-xl border-2 bg-white/90 resize-y min-h-[100px] transition-colors duration-200 focus:border-primary-orange focus:bg-white focus:ring-0 ${
        error ? 'border-risk-high' : 'border-primary-gold/50 hover:border-primary-orange/50'
      } ${className}`}
      aria-invalid={error ? 'true' : undefined}
      {...props}
    />
    {error && (
      <p className="text-sm text-risk-high font-medium" role="alert">
        {error}
      </p>
    )}
  </div>
);

export const Select = ({ label, id, error, children, className = '', ...props }) => (
  <div className="space-y-1.5">
    {label && (
      <label htmlFor={id} className="block text-sm font-semibold text-gray-800">
        {label}
      </label>
    )}
    <select
      id={id}
      className={`w-full px-4 py-3 rounded-xl border-2 bg-white/90 cursor-pointer transition-colors duration-200 focus:border-primary-orange focus:bg-white appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27 viewBox=%270 0 12 8%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 stroke=%27%23556B2F%27 stroke-width=%271.5%27 fill=%27none%27 stroke-linecap=%27round%27/%3E%3C/svg%3E')] bg-no-repeat bg-[right_1rem_center] pr-10 ${
        error ? 'border-risk-high' : 'border-primary-gold/50 hover:border-primary-orange/50'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
    {error && (
      <p className="text-sm text-risk-high font-medium" role="alert">
        {error}
      </p>
    )}
  </div>
);

export default Input;
