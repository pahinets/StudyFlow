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
      shapeRendering="geometricPrecision"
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
        d="M15.5 35.2C20.5 36.0 25.1 37.3 28.9 38.9V49.2C25.1 47.6 20.5 46.3 15.5 45.5Z"
        fill="#bfdbfe"
        stroke="#bfdbfe"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M48.5 35.2C43.5 36.0 38.9 37.3 35.1 38.9V49.2C38.9 47.6 43.5 46.3 48.5 45.5Z"
        fill="#ffffff"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 24 29 31.5 44.5 16"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
