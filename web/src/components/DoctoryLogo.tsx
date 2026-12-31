export function DoctoryLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="12" fill="#2563EB" />
      <path
        d="M24 11V17M24 11C19.5817 11 16 14.5817 16 19V22C16 26.4183 19.5817 30 24 30C28.4183 30 32 26.4183 32 22V19C32 14.5817 28.4183 11 24 11Z"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M24 30V33C24 35.7614 26.2386 38 29 38C31.7614 38 34 35.7614 34 33V31"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="34" cy="29" r="2.8" fill="#22C55E" stroke="white" strokeWidth="1.5" />
      <path
        d="M21.5 20.5H26.5M24 18V23"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
