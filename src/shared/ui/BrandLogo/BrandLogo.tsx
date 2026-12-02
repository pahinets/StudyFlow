interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 32, className }: BrandLogoProps) {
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
      <rect width="64" height="64" rx="14" fill="#1d4ed8" />
      <rect x="14" y="16" width="36" height="36" rx="8" stroke="#ffffff" strokeWidth="4.5" />
      <path d="M24 12v8M40 12v8" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
      <path
        d="m23.5 35.5 6 6 11-11"
        stroke="#ffffff"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
