import React from 'react';
import { Link } from 'react-router-dom';

const SIZES = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-16 w-16',
};

/**
 * Application logo from /logo.png (circular)
 * @param {'default' | 'contained'} variant - contained adds a light circular backdrop for colored panels
 */
const Logo = ({
  to = '/',
  size = 'md',
  variant = 'default',
  className = '',
  asLink = true,
}) => {
  const image = (
    <img
      src={`${process.env.PUBLIC_URL}/logo.png`}
      alt="DAA — Dining Allergy Awareness"
      className={`${SIZES[size]} rounded-full object-cover shrink-0`}
    />
  );

  const content =
    variant === 'contained' ? (
      <span className="inline-flex rounded-full bg-white/95 p-0.5 shadow-soft ring-2 ring-white/40">
        {image}
      </span>
    ) : (
      <span className="inline-flex rounded-full ring-2 ring-primary-gold/60 shadow-gold overflow-hidden">
        {image}
      </span>
    );

  if (!asLink) {
    return <span className={`inline-flex items-center shrink-0 ${className}`}>{content}</span>;
  }

  return (
    <Link
      to={to}
      className={`inline-flex items-center shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-green ${className}`}
      aria-label="DAA Home"
    >
      {content}
    </Link>
  );
};

export default Logo;
