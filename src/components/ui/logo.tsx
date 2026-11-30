interface LogoProps {
  readonly tone?: 'light' | 'dark';
  readonly className?: string;
  readonly title?: string;
}

const INK = { light: '#0C1412', dark: '#F2F5F3' } as const;
const DOT = { light: '#0E9F72', dark: '#3DF2B0' } as const;

/** The وزن wordmark. `tone` is the background it sits on. */
export function Logo({ tone = 'light', className, title = 'Wazn' }: LogoProps) {
  const ink = INK[tone];
  const dot = DOT[tone];
  return (
    <svg viewBox="0 20 400 200" className={className} role="img" aria-label={title}>
      <circle cx="335" cy="95" r="30" fill="none" stroke={ink} strokeWidth="26" />
      <path
        d="M352 120 C 356 165, 320 196, 262 196"
        fill="none"
        stroke={ink}
        strokeWidth="26"
        strokeLinecap="round"
      />
      <path
        d="M222 98 C 228 140, 214 178, 176 194"
        fill="none"
        stroke={ink}
        strokeWidth="26"
        strokeLinecap="round"
      />
      <circle cx="222" cy="52" r="16" fill={dot} />
      <path
        d="M150 104 A 55 55 0 0 1 40 104"
        fill="none"
        stroke={ink}
        strokeWidth="26"
        strokeLinecap="round"
      />
      <circle cx="95" cy="52" r="16" fill={dot} />
    </svg>
  );
}
