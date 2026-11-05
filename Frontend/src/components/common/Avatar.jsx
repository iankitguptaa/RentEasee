import React from 'react';

// Shows the user's uploaded photo, or their initial when none has been uploaded.
// Never falls back to a stock photo.
export const Avatar = ({ src, name = '', className = '', textClassName = 'text-xs' }) => {
  if (src) {
    return <img src={src} alt={name || 'User'} className={`object-cover ${className}`} />;
  }
  const initial = (name.trim()[0] || '?').toUpperCase();
  return (
    <span
      role="img"
      aria-label={name || 'User'}
      className={`flex items-center justify-center bg-[#16a34a]/10 text-[#16a34a] font-bold select-none ${textClassName} ${className}`}
    >
      {initial}
    </span>
  );
};
