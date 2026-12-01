interface FinTrackLogoProps {
  className?: string;
}

export function FinTrackLogo({ className = 'h-11 w-11' }: FinTrackLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#4F46E5" />
      <path
        d="M12 27V13.5C12 12.6716 12.6716 12 13.5 12H27.5C28.3284 12 29 12.6716 29 13.5C29 14.3284 28.3284 15 27.5 15H15.5V19H24C24.8284 19 25.5 19.6716 25.5 20.5C25.5 21.3284 24.8284 22 24 22H15.5V27C15.5 27.8284 14.8284 28.5 14 28.5H13.5C12.6716 28.5 12 27.8284 12 27Z"
        fill="white"
      />
      <path
        d="M20.5 26.5L23.5 23.5L25.5 25.5L29 21.5"
        stroke="#A5B4FC"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="29" cy="21.5" r="1.75" fill="#A5B4FC" />
    </svg>
  );
}
