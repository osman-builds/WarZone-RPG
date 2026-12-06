'use client';

import dynamic from 'next/dynamic';

// Dynamically import so Three.js never runs on the server
const BattlefieldScene = dynamic(
  () => import('./BattlefieldScene').then(m => ({ default: m.BattlefieldScene })),
  { ssr: false, loading: () => null },
);

interface Scene3DCanvasProps {
  mode?: 'slow' | 'active';
}

/**
 * Full-screen fixed 3D background canvas.
 * Drop this as the first child of any page wrapper.
 */
export function Scene3DCanvas({ mode = 'slow' }: Scene3DCanvasProps) {
  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    >
      <BattlefieldScene className="w-full h-full" mode={mode} />
      {/* Dark overlay so UI text stays readable over the 3D scene */}
      <div className="absolute inset-0 bg-background/70" />
    </div>
  );
}
