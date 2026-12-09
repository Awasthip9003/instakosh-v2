import React from 'react';

const BRAND_LETTERS = [
  { char: 'I', colorClass: 'text-[#E11D48] dark:text-rose-400' },
  { char: 'n', colorClass: 'text-[#C2410C] dark:text-orange-400' },
  { char: 's', colorClass: 'text-[#B45309] dark:text-amber-300' },
  { char: 't', colorClass: 'text-[#DB2777] dark:text-pink-400' },
  { char: 'a', colorClass: 'text-[#7C3AED] dark:text-violet-400' },
  { char: 'K', colorClass: 'text-[#2563EB] dark:text-sky-400' },
  { char: 'o', colorClass: 'text-[#0F766E] dark:text-teal-400' },
  { char: 's', colorClass: 'text-[#9333EA] dark:text-purple-400' },
  { char: 'h', colorClass: 'text-[#E11D48] dark:text-rose-400' },
] as const;

interface BrandWordmarkProps {
  className?: string;
  showUnderline?: boolean;
}

export function BrandWordmark({
  className = '',
  showUnderline = true,
}: BrandWordmarkProps) {
  return (
    <span
      aria-label="InstaKosh"
      className={`group relative inline-flex flex-col items-start leading-none ${className}`}
    >
      <span aria-hidden="true" className="inline-flex items-baseline">
        {BRAND_LETTERS.map((item, idx) => (
          <span
            key={`${item.char}-${idx}`}
            className={`${item.colorClass} inline-block transition-transform duration-150 group-hover:-translate-y-0.5`}
          >
            {item.char}
          </span>
        ))}
      </span>
      {showUnderline && (
        <span
          aria-hidden="true"
          className="mt-0.5 h-[2px] w-full rounded-full bg-gradient-to-r from-[#E11D48] via-[#F59E0B] via-[#7C3AED] to-[#2563EB] opacity-80 group-hover:opacity-100 transition-opacity"
        />
      )}
    </span>
  );
}
