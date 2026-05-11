import React from 'react';

/**
 * Reusable Skeleton component for perceived performance.
 * usage: <Skeleton variant="text" className="w-1/2" />
 */
const Skeleton = ({ variant = 'text', className = '', style = {} }) => {
  const variantClass = {
    text: 'skeleton-text',
    title: 'skeleton-title',
    avatar: 'skeleton-avatar',
    rect: 'skeleton-rect'
  }[variant] || 'skeleton-rect';

  return (
    <div 
      className={`skeleton ${variantClass} ${className}`} 
      style={style}
    />
  );
};

export default Skeleton;
