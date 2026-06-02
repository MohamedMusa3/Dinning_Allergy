import React from 'react';
import { motion } from 'framer-motion';

const variants = {
  primary:
    'bg-primary-green text-white hover:bg-primary-green-dark shadow-soft hover:shadow-lift',
  secondary:
    'bg-white text-primary-green border-2 border-primary-gold hover:bg-primary-gold hover:text-primary-green-dark shadow-gold',
  ghost: 'bg-transparent text-primary-green hover:bg-primary-orange/15 hover:text-primary-orange-dark',
  cream:
    'bg-primary-gold text-primary-green-dark hover:bg-primary-orange hover:text-white shadow-gold font-bold',
  orange:
    'bg-primary-orange text-white hover:bg-primary-orange-dark shadow-lift',
  danger: 'bg-risk-high text-white hover:bg-red-700',
};

const sizes = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-6 py-3 text-base rounded-2xl',
  lg: 'px-8 py-4 text-lg rounded-2xl',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  disabled = false,
  type = 'button',
  onClick,
  as: Component = 'button',
  ...props
}) => {
  const baseClasses = `inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-orange disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`;

  if (Component !== 'button') {
    return (
      <motion.div whileHover={{ scale: disabled ? 1 : 1.02 }} whileTap={{ scale: disabled ? 1 : 0.98 }}>
        <Component className={baseClasses} {...props}>
          {children}
        </Component>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      className={baseClasses}
      disabled={disabled || isLoading}
      onClick={onClick}
      whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden />
          <span>Loading...</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
};

export default Button;
