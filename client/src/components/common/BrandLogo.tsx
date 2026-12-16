import React from 'react';

interface BrandLogoProps {
  light?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ light = false, className = '' }) => {
  const strokeMain = light ? '#F5F3EE' : '#182820';
  const strokeAccent = '#C1AD91';

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M5 30V13L18 6L31 13V30" stroke={strokeMain} strokeWidth="1.75" />
        <path d="M12.5 30V18H23.5V30" stroke={strokeAccent} strokeWidth="1.6" />
        <line x1="2" y1="30" x2="34" y2="30" stroke={strokeMain} strokeWidth="1.75" />
      </svg>
      <span
        className={`font-heading text-sm md:text-base font-semibold tracking-[0.32em] ${
          light ? 'text-ivory' : 'text-forest'
        }`}
      >
        EVERHAUS
      </span>
    </span>
  );
};
