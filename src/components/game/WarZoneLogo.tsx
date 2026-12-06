import { cn } from '@/lib/utils';

interface WarZoneLogoProps {
  /** px size of the icon square */
  size?: number;
  className?: string;
  /** Show or hide the text wordmark next to the icon */
  showWordmark?: boolean;
  wordmarkSize?: 'sm' | 'md' | 'lg' | 'xl';
}

const wordmarkClasses = {
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-3xl',
  xl: 'text-5xl',
};

/**
 * WarZone RPG brand logo — custom SVG skull with crosshair reticle overlay.
 * All paths hand-crafted; no stock icons.
 */
export function WarZoneLogo({
  size = 48,
  className,
  showWordmark = false,
  wordmarkSize = 'lg',
}: WarZoneLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      {/* ── Icon mark ── */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Outer ring */}
        <circle cx="32" cy="32" r="30" stroke="#C5A028" strokeWidth="2" strokeDasharray="6 3" />

        {/* Skull cranium */}
        <path
          d="M32 10 C18 10 12 20 12 28 C12 36 16 40 20 42 L20 50 L44 50 L44 42 C48 40 52 36 52 28 C52 20 46 10 32 10 Z"
          fill="#1a1f2e"
          stroke="#C5A028"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Skull cheekbone shading */}
        <path
          d="M20 42 L20 50 L28 50 L28 44 Z"
          fill="#C5A028"
          opacity="0.15"
        />
        <path
          d="M44 42 L44 50 L36 50 L36 44 Z"
          fill="#C5A028"
          opacity="0.15"
        />

        {/* Teeth divider line */}
        <line x1="20" y1="50" x2="44" y2="50" stroke="#C5A028" strokeWidth="1" />
        {/* Teeth gaps */}
        <line x1="26" y1="44" x2="26" y2="50" stroke="#C5A028" strokeWidth="1" />
        <line x1="32" y1="44" x2="32" y2="50" stroke="#C5A028" strokeWidth="1" />
        <line x1="38" y1="44" x2="38" y2="50" stroke="#C5A028" strokeWidth="1" />

        {/* Left eye socket */}
        <ellipse cx="24" cy="29" rx="5" ry="6" fill="#C5A028" opacity="0.9" />
        <ellipse cx="24" cy="29" rx="3" ry="4" fill="#0d1017" />

        {/* Right eye socket */}
        <ellipse cx="40" cy="29" rx="5" ry="6" fill="#C5A028" opacity="0.9" />
        <ellipse cx="40" cy="29" rx="3" ry="4" fill="#0d1017" />

        {/* Nose cavity */}
        <path
          d="M29 36 Q32 39 35 36 L34 33 Q32 35 30 33 Z"
          fill="#C5A028"
          opacity="0.7"
        />

        {/* ── Crosshair reticle overlay ── */}
        {/* Horizontal arms — gap in center */}
        <line x1="2"  y1="32" x2="18" y2="32" stroke="#C5A028" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="46" y1="32" x2="62" y2="32" stroke="#C5A028" strokeWidth="1.5" strokeLinecap="round" />
        {/* Vertical arms — gap in center */}
        <line x1="32" y1="2"  x2="32" y2="14" stroke="#C5A028" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="32" y1="52" x2="32" y2="62" stroke="#C5A028" strokeWidth="1.5" strokeLinecap="round" />

        {/* Center dot */}
        <circle cx="32" cy="32" r="2" fill="#C5A028" />

        {/* Corner bracket ticks — top-left */}
        <path d="M6 10 L6 6 L10 6"  stroke="#C5A028" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* top-right */}
        <path d="M58 10 L58 6 L54 6" stroke="#C5A028" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* bottom-left */}
        <path d="M6 54 L6 58 L10 58" stroke="#C5A028" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* bottom-right */}
        <path d="M58 54 L58 58 L54 58" stroke="#C5A028" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* ── Wordmark ── */}
      {showWordmark && (
        <span
          className={cn(
            'font-black tracking-widest uppercase leading-none select-none',
            'text-transparent bg-clip-text',
            'bg-gradient-to-b from-[#f0d060] via-[#C5A028] to-[#8a6e10]',
            wordmarkClasses[wordmarkSize],
          )}
          style={{ fontFamily: "'Orbitron', 'Share Tech Mono', monospace", letterSpacing: '0.15em' }}
        >
          War<span style={{ color: '#e63535', WebkitTextStroke: '0px', background: 'none', WebkitBackgroundClip: 'unset' }} className="text-[#e63535]">Zone</span>
          <span className="block text-[0.45em] tracking-[0.5em] text-[#C5A028]/70 font-light mt-[-0.1em]">
            R&nbsp;&nbsp;P&nbsp;&nbsp;G
          </span>
        </span>
      )}
    </span>
  );
}
