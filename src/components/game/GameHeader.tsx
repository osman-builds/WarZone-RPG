'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WarZoneLogo } from './WarZoneLogo';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/',       label: 'Home'   },
  { href: '/game',   label: 'Deploy' },
  { href: '/scores', label: 'Intel'  },
];

export function GameHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
      {/* Top accent bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C5A028] to-transparent" />

      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-0 outline-none">
          <WarZoneLogo size={36} showWordmark wordmarkSize="sm" className="transition-opacity group-hover:opacity-80" />
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'relative px-3 py-1.5 text-xs font-brand font-bold uppercase tracking-widest transition-colors',
                  active
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {active && (
                  <span className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-primary rounded-full" />
                )}
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
