import React from 'react';

const Logo = ({ width = 10, height = 10, className = '' }) => {
  return (
    <div className={className}>
      <img
        src="/assets/DevplexLogo.png"
        alt="Devplex Logo"
        className={`w-${width} h-${height} rounded-md ${className}`}
      />
    </div>
  );
};

export default Logo;