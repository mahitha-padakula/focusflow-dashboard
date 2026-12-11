import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md';
}

export function Logo({ size = 'md' }: LogoProps) {
  const iconBox = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-[10px]';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${iconBox} bg-[#635BFF] text-white inline-flex items-center justify-center shadow-xs shrink-0`}
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2.2" opacity="0.35" />
          <path
            d="M12 3.5A8.5 8.5 0 0 1 20.5 12"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M9 12.2L11.2 14.4L15.5 9.8"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className={`${textSize} font-display font-bold tracking-tight text-[#202033]`}>
        FocusFlow
      </span>
    </span>
  );
}
