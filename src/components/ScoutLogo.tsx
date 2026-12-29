interface ScoutLogoProps {
  className?: string;
}

export function ScoutLogo({ className = '' }: ScoutLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M14 2.5L4.5 6.4V13.3C4.5 19.2 8.55 24.45 14 26C19.45 24.45 23.5 19.2 23.5 13.3V6.4L14 2.5Z"
          fill="#112036"
          stroke="#2DD4BF"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M10.2 14.3L12.75 16.85L18.1 11.5"
          stroke="#5EEAD4"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-[#F1F5F9]">
        Scout
      </span>
    </span>
  );
}
