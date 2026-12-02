import { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 32, className }: BrandLogoProps) {
  const uid = useId();
  const bgId = `${uid}-bg`;
  const glowId = `${uid}-glow`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="52%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <radialGradient
          id={glowId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(18 14) scale(28)"
        >
          <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${bgId})`} />
      <rect width="64" height="64" rx="15" fill={`url(#${glowId})`} />
      <path
        d="M14 35.5C14 34.12 15.12 33.1 16.48 33.34C21.2 34.16 26.2 35.58 30.4 37.5V51C26.1 49.05 21.1 47.72 16.12 46.96C14.9 46.77 14 45.72 14 44.48V35.5Z"
        fill="#bfdbfe"
      />
      <path
        d="M50 35.5C50 34.12 48.88 33.1 47.52 33.34C42.8 34.16 37.8 35.58 33.6 37.5V51C37.9 49.05 42.9 47.72 47.88 46.96C49.1 46.77 50 45.72 50 44.48V35.5Z"
        fill="#ffffff"
      />
      <path
        d="M21.5 24.5 29 32 45 16"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
