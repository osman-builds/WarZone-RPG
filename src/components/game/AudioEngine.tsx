'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * Procedural covert military ambient audio engine.
 * Built entirely with Web Audio API — zero external audio files.
 *
 * Layers:
 *  1. Deep sub-bass drone  — low-frequency oscillator, slow LFO tremolo
 *  2. Wind noise           — filtered white noise, slow volume envelope
 *  3. Distant artillery    — random low-boom impulses every 8–20s
 *  4. Radio static bursts  — short band-pass filtered noise, random intervals
 *  5. Tension pulse        — slow heartbeat-like low thud every ~2s
 */
export function AudioEngine() {
  const ctxRef      = useRef<AudioContext | null>(null);
  const nodesRef    = useRef<AudioNode[]>([]);
  const startedRef  = useRef(false);
  const [muted, setMuted]   = useState(false);
  const [started, setStarted] = useState(false);
  const masterRef   = useRef<GainNode | null>(null);

  const buildAudio = () => {
    if (startedRef.current) return;
    startedRef.current = true;

    const ctx = new AudioContext();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 3); // fade in over 3s
    master.connect(ctx.destination);
    masterRef.current = master;

    // ── 1. Deep sub-bass drone ──────────────────────────────────────────────
    const drone = ctx.createOscillator();
    drone.type = 'sawtooth';
    drone.frequency.setValueAtTime(38, ctx.currentTime);           // very low
    drone.frequency.linearRampToValueAtTime(41, ctx.currentTime + 8);
    drone.frequency.linearRampToValueAtTime(36, ctx.currentTime + 16);

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(80, ctx.currentTime);
    droneFilter.Q.setValueAtTime(2, ctx.currentTime);

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.18, ctx.currentTime);

    // LFO tremolo on drone
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.15, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.06, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(droneGain.gain);

    drone.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(master);
    drone.start();
    lfo.start();
    nodesRef.current.push(drone, lfo);

    // ── 2. Wind noise ───────────────────────────────────────────────────────
    const windBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const windData = windBuf.getChannelData(0);
    for (let i = 0; i < windData.length; i++) windData[i] = Math.random() * 2 - 1;

    const wind = ctx.createBufferSource();
    wind.buffer = windBuf;
    wind.loop = true;
    wind.loopStart = 0;
    wind.loopEnd = windBuf.duration;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(400, ctx.currentTime);
    windFilter.Q.setValueAtTime(0.3, ctx.currentTime);

    // Slow wind volume sweep
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.04, ctx.currentTime);

    const scheduleWind = () => {
      const now = ctx.currentTime;
      windGain.gain.linearRampToValueAtTime(0.07, now + 4);
      windGain.gain.linearRampToValueAtTime(0.025, now + 10);
      windGain.gain.linearRampToValueAtTime(0.055, now + 18);
      windGain.gain.linearRampToValueAtTime(0.03, now + 26);
      setTimeout(scheduleWind, 28000);
    };
    scheduleWind();

    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    wind.start();
    nodesRef.current.push(wind);

    // ── 3. Distant artillery booms ──────────────────────────────────────────
    const scheduleBoom = () => {
      const delay = 8000 + Math.random() * 14000;
      setTimeout(() => {
        if (!ctxRef.current) return;
        const c = ctxRef.current;
        const boomBuf = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate);
        const bd = boomBuf.getChannelData(0);
        for (let i = 0; i < bd.length; i++) {
          const env = Math.exp(-i / (c.sampleRate * 0.4));
          bd[i] = (Math.random() * 2 - 1) * env;
        }
        const boom = c.createBufferSource();
        boom.buffer = boomBuf;
        const boomFilter = c.createBiquadFilter();
        boomFilter.type = 'lowpass';
        boomFilter.frequency.setValueAtTime(55 + Math.random() * 20, c.currentTime);
        const boomGain = c.createGain();
        boomGain.gain.setValueAtTime(0.28 + Math.random() * 0.14, c.currentTime);
        boom.connect(boomFilter);
        boomFilter.connect(boomGain);
        boomGain.connect(master);
        boom.start();
        scheduleBoom();
      }, delay);
    };
    scheduleBoom();

    // ── 4. Radio static bursts ──────────────────────────────────────────────
    const scheduleRadio = () => {
      const delay = 5000 + Math.random() * 12000;
      setTimeout(() => {
        if (!ctxRef.current) return;
        const c = ctxRef.current;
        const len = c.sampleRate * (0.08 + Math.random() * 0.18);
        const rBuf = c.createBuffer(1, len, c.sampleRate);
        const rd   = rBuf.getChannelData(0);
        for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
        const radio = c.createBufferSource();
        radio.buffer = rBuf;
        const rFilter = c.createBiquadFilter();
        rFilter.type = 'bandpass';
        rFilter.frequency.setValueAtTime(1800 + Math.random() * 800, c.currentTime);
        rFilter.Q.setValueAtTime(4, c.currentTime);
        const rGain = c.createGain();
        rGain.gain.setValueAtTime(0.09, c.currentTime);
        radio.connect(rFilter);
        rFilter.connect(rGain);
        rGain.connect(master);
        radio.start();
        scheduleRadio();
      }, delay);
    };
    scheduleRadio();

    // ── 5. Tension heartbeat pulse ──────────────────────────────────────────
    const schedulePulse = () => {
      setTimeout(() => {
        if (!ctxRef.current) return;
        const c = ctxRef.current;
        // double-thud
        [0, 0.12].forEach(offset => {
          const pBuf = c.createBuffer(1, c.sampleRate * 0.18, c.sampleRate);
          const pd   = pBuf.getChannelData(0);
          for (let i = 0; i < pd.length; i++) {
            const env = Math.exp(-i / (c.sampleRate * 0.05));
            pd[i] = (Math.random() * 2 - 1) * env * 0.6;
          }
          const pulse = c.createBufferSource();
          pulse.buffer = pBuf;
          const pFilter = c.createBiquadFilter();
          pFilter.type = 'lowpass';
          pFilter.frequency.setValueAtTime(70, c.currentTime);
          const pGain = c.createGain();
          pGain.gain.setValueAtTime(0.14, c.currentTime + offset);
          pulse.connect(pFilter);
          pFilter.connect(pGain);
          pGain.connect(master);
          pulse.start(c.currentTime + offset);
        });
        schedulePulse();
      }, 1800 + Math.random() * 400);
    };
    schedulePulse();

    setStarted(true);
  };

  // Start on first user interaction (browser autoplay policy)
  useEffect(() => {
    const start = () => {
      buildAudio();
      window.removeEventListener('click', start);
      window.removeEventListener('keydown', start);
    };
    window.addEventListener('click', start);
    window.addEventListener('keydown', start);
    return () => {
      window.removeEventListener('click', start);
      window.removeEventListener('keydown', start);
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      ctxRef.current?.close();
    };
  }, []);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!masterRef.current || !ctxRef.current) {
      // Not started yet — start now
      buildAudio();
      return;
    }
    const newMuted = !muted;
    setMuted(newMuted);
    masterRef.current.gain.linearRampToValueAtTime(
      newMuted ? 0 : 0.7,
      ctxRef.current.currentTime + 0.5,
    );
  };

  return (
    <button
      onClick={toggleMute}
      title={started ? (muted ? 'Unmute audio' : 'Mute audio') : 'Enable audio'}
      className="
        fixed bottom-4 right-4 z-50
        w-9 h-9 flex items-center justify-center rounded
        border border-[#C5A028]/30 bg-background/70 backdrop-blur-sm
        text-[#C5A028]/70 hover:text-[#C5A028] hover:border-[#C5A028]/60
        transition-all
      "
    >
      {muted || !started
        ? <VolumeX className="w-4 h-4" />
        : <Volume2 className="w-4 h-4" />
      }
    </button>
  );
}
