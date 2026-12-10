import { siteConfig } from "@/content/site";

type WebgiverseLogoProps = {
  size?: number;
  withText?: boolean;
  className?: string;
};

export function WebgiverseLogo({ size = 40, withText = false, className = "" }: WebgiverseLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="20" stroke="#5B21B6" strokeWidth="3" strokeDasharray="94 32" strokeLinecap="round" />
        <path
          d="M13 16.5 L18 31.5 L24 20.5 L30 31.5 L35 16.5"
          stroke="#1D4ED8"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M39 5 L40.6 9.4 L45 11 L40.6 12.6 L39 17 L37.4 12.6 L33 11 L37.4 9.4 Z" fill="#5B21B6" />
      </svg>
      {withText ? (
        <span className="font-display text-xl font-bold tracking-tight text-foreground">
          {siteConfig.name}
        </span>
      ) : null}
    </span>
  );
}
