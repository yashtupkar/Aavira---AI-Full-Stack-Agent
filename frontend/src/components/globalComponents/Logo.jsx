import React from 'react';
import BRAND from '../../config/brand';

const Logo = ({ width = 10, height = 10, className = '' }) => {
  return (
    <div className={className}>
      <img
        src={BRAND.logoPath}
        alt={`${BRAND.name} Logo`}
        className={`w-${width} h-${height} rounded-md ${className}`}
      />
    </div>
  );
};

export default Logo;