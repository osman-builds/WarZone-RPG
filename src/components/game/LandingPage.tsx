'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { WarZoneLogo } from '@/components/game/WarZoneLogo';
import { Scene3DCanvas } from '@/components/game/Scene3DCanvas';
import { useGameContext } from '@/contexts/GameContext';

export function LandingPage() {
  const router = useRouter();
  const { setPlayerStats, addLogEntry } = useGameContext();
  const [playerName, setPlayerName] = useState('');
  const [nameError, setNameError] = useState('');

  const handleStartGame = () => {
    const trimmed = playerName.trim();
    if (trimmed.length < 2) {
      setNameError('Callsign requires at least 2 characters.');
      return;
    }
    if (trimmed.length > 20) {
      setNameError('Max 20 characters.');
      return;
    }
    setPlayerStats({ name: trimmed });
    addLogEntry(`Operator "${trimmed}" deployed. Mission ready.`, 'info');
    router.push('/game');
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-background">

      {/* ── Three.js 3D battlefield background ── */}
      <Scene3DCanvas mode="slow" />

      {/* ── Scanline + vignette on top of 3D ── */}
      <div className="fixed inset-0 z-[1] pointer-events-none scanlines" />
      <div className="fixed inset-0 z-[2] pointer-events-none vignette" />

      {/* ── Horizontal accent lines ── */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-[3] bg-gradient-to-r from-transparent via-[#C5A028] to-transparent pointer-events-none" />
      <div className="fixed bottom-0 left-0 right-0 h-[2px] z-[3] bg-gradient-to-r from-transparent via-[#C5A028]/40 to-transparent pointer-events-none" />

      {/* ── Main content — floats above the 3D scene ── */}
      <main className="relative z-10 flex flex-col items-center gap-10 px-4 w-full max-w-lg perspective-1500">

        {/* Logo block — 3D floating effect */}
        <div className="animate-slide-up-1 flex flex-col items-center gap-4 animate-float-3d">
          <div className="animate-gold-pulse rounded-full p-1">
            <WarZoneLogo size={96} className="animate-flicker" />
          </div>

          {/* Wordmark */}
          <div className="text-center leading-none select-none">
            <h1
              className="font-brand font-black uppercase tracking-[0.18em] animate-shimmer"
              style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)' }}
            >
              War<span className="text-[#e63535]" style={{ WebkitTextFillColor: '#e63535' }}>Zone</span>
            </h1>
            <p
              className="font-brand font-bold tracking-[0.7em] text-[#C5A028]/60 uppercase mt-1"
              style={{ fontSize: 'clamp(0.6rem, 2vw, 0.8rem)' }}
            >
              R&nbsp;&nbsp;&nbsp;P&nbsp;&nbsp;&nbsp;G
            </p>
          </div>

          <p className="text-muted-foreground text-sm text-center tracking-wide max-w-xs">
            Enter the theatre of war.&nbsp;
            <span className="text-foreground/70">Your mission awaits.</span>
          </p>
        </div>

        {/* Divider */}
        <div className="animate-slide-up-2 w-full flex items-center gap-3">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#C5A028]/40" />
          <span className="text-[#C5A028]/50 font-brand text-xs tracking-widest">OPERATIVE</span>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#C5A028]/40" />
        </div>

        {/* Callsign input — 3D tilt card */}
        <div className="animate-slide-up-3 w-full hud-panel-3d shadow-3d border border-[#C5A028]/20 rounded-md bg-background/60 backdrop-blur-sm p-5 bracket-corners">
          <label
            htmlFor="callsign"
            className="flex items-center gap-2 text-xs font-brand font-bold uppercase tracking-[0.3em] text-[#C5A028]/80 mb-3"
          >
            <span className="text-[#C5A028] animate-blink">▌</span>
            Enter Callsign
          </label>
          <input
            id="callsign"
            type="text"
            placeholder="e.g. GHOST / REAPER / SPECTER"
            value={playerName}
            onChange={(e) => { setPlayerName(e.target.value); setNameError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && handleStartGame()}
            maxLength={20}
            autoComplete="off"
            spellCheck={false}
            className="
              w-full bg-transparent border border-[#C5A028]/30 rounded px-4 py-3
              text-center text-base font-brand font-bold tracking-[0.2em] uppercase
              text-foreground placeholder:text-muted-foreground/40
              focus:outline-none focus:border-[#C5A028]/80 focus:ring-0
              transition-colors
            "
          />
          {nameError && (
            <p className="text-xs text-destructive font-mono tracking-wide mt-2">{nameError}</p>
          )}
        </div>

        {/* CTA buttons — 3D depth */}
        <div className="animate-slide-up-4 w-full flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleStartGame}
            className="
              flex-1 group relative overflow-hidden btn-3d
              border border-[#C5A028] bg-[#C5A028]/10
              text-[#C5A028] font-brand font-black uppercase tracking-[0.2em] text-sm
              px-6 py-4 rounded transition-all
              hover:bg-[#C5A028]/20 hover:shadow-[0_0_20px_rgba(197,160,40,0.3)]
            "
          >
            <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-[#C5A028]/20 to-transparent skew-x-12" />
            <span className="relative">▶&nbsp; Deploy to Warzone</span>
          </button>

          <Link
            href="/scores"
            className="
              flex-1 relative btn-3d
              border border-border/60 bg-muted/20
              text-muted-foreground font-brand font-bold uppercase tracking-[0.2em] text-sm
              px-6 py-4 rounded text-center transition-all
              hover:border-[#C5A028]/40 hover:text-foreground
            "
          >
            ◈&nbsp; Top Scores
          </Link>
        </div>

        {/* Stat strip — 3D cards */}
        <div className="animate-slide-up-4 w-full grid grid-cols-3 gap-2 text-center">
          {[
            { label: 'Missions', value: '∞' },
            { label: 'No API Key', value: '✓' },
            { label: 'Free Play', value: '✓' },
          ].map(({ label, value }) => (
            <div key={label} className="card-3d border border-border/40 rounded py-2 px-1 bg-card/50 backdrop-blur-sm">
              <p className="text-[#C5A028] font-brand font-black text-base">{value}</p>
              <p className="text-muted-foreground text-[10px] uppercase tracking-widest mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="relative z-10 mt-12 pb-6 text-center">
        <p className="text-muted-foreground/40 text-xs font-mono tracking-widest">
          &copy; {new Date().getFullYear()} WARZONE RPG — ALL RIGHTS RESERVED
        </p>
      </footer>
    </div>
  );
}
