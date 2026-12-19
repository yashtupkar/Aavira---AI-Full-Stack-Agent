import React from 'react';
import BRAND from '../../config/brand';

const Logo = ({ width = 10, height = 10, className = '' }) => {
  return (
    <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
      <img
        src={BRAND.logoPath}
        alt={`${BRAND.name} Logo`}
        style={{ width: `${width * 4}px`, height: `${height * 4}px` }}
        className="object-contain rounded-md"
      />
    </div>
  );
};

export default Logo;