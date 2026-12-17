import { cn } from '@/lib/utils';

export function LogoMark({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
    >
      <defs>
        <linearGradient
          id="ff-logo-gradient"
          x1="0"
          y1="0"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#fb923c" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#ff-logo-gradient)" />
      <path
        d="M10.5 13h7.25a4.75 4.75 0 0 1 0 9.5h-3.5a4.75 4.75 0 0 0 0 9.5h15.25"
        fill="none"
        stroke="white"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <circle cx="10.5" cy="13" r="3.1" fill="white" />
      <circle cx="29.5" cy="32" r="3.1" fill="white" />
    </svg>
  );
}

export function Brand({
  theme = 'light',
  size = 32,
  className,
  wordmarkClassName,
}: {
  theme?: 'light' | 'dark';
  size?: number;
  className?: string;
  wordmarkClassName?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 leading-none', className)}>
      <LogoMark size={size} />
      <span
        className={cn(
          'text-[1.2rem] font-bold tracking-[-0.035em] whitespace-nowrap',
          theme === 'dark' ? 'text-white' : 'text-foreground',
          wordmarkClassName,
        )}
      >
        Flow<span className="text-primary">Forge</span>
      </span>
    </span>
  );
}
