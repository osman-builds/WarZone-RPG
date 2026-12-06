import type { Metadata } from 'next';
import { Geist_Mono } from 'next/font/google';
import { Orbitron } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { GameProvider } from '@/contexts/GameContext';

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const orbitron = Orbitron({
  variable: '--font-orbitron',
  subsets: ['latin'],
  weight: ['400', '700', '900'],
});

export const metadata: Metadata = {
  title: 'WarZone RPG — Enter the Theatre of War',
  description:
    'A tactical browser RPG. Scout, engage, complete missions, level up. No download required.',
  keywords: ['warzone', 'rpg', 'tactical', 'browser game', 'missions'],
  themeColor: '#0d1017',
  openGraph: {
    title: 'WarZone RPG',
    description: 'A tactical browser RPG. Scout, engage, complete missions, level up.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistMono.variable} ${orbitron.variable} antialiased bg-background text-foreground`}
      >
        <GameProvider>
          {children}
          <Toaster />
        </GameProvider>
      </body>
    </html>
  );
}
