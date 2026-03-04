/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store';
import { motion } from 'motion/react';

interface JoystickProps {
  onMove: (x: number, y: number) => void;
  className?: string;
  label?: string;
}

function Joystick({ onMove, className, label }: JoystickProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const origin = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    origin.current = { x: centerX, y: centerY };
    isDragging.current = true;
    containerRef.current.setPointerCapture(e.pointerId);
    handlePointerMove(e);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;

    const maxDist = 40;
    const dx = e.clientX - origin.current.x;
    const dy = e.clientY - origin.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    let x = dx;
    let y = dy;

    if (dist > maxDist) {
      const angle = Math.atan2(dy, dx);
      x = Math.cos(angle) * maxDist;
      y = Math.sin(angle) * maxDist;
    }

    setPosition({ x, y });
    onMove(x / maxDist, y / maxDist);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    setPosition({ x: 0, y: 0 });
    onMove(0, 0);
    if (containerRef.current) {
      containerRef.current.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-32 h-32 bg-black/20 rounded-full flex items-center justify-center touch-none select-none backdrop-blur-md border-2 border-white/10 ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className="absolute w-12 h-12 bg-white/30 rounded-full shadow-xl"
        style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      />
      {label && <div className="absolute -bottom-8 text-white/40 text-[10px] font-black uppercase tracking-[0.2em]">{label}</div>}
    </div>
  );
}

function TouchLookArea() {
  const setMobileInput = useGameStore(state => state.setMobileInput);
  const lastPos = useRef({ x: 0, y: 0 });
  const isTouching = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    isTouching.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isTouching.current) return;
    
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    
    // Sensitivity adjustment
    const sensitivity = 0.5;
    setMobileInput({ look: { x: dx * sensitivity, y: dy * sensitivity } });
    
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isTouching.current = false;
    setMobileInput({ look: { x: 0, y: 0 } });
  };

  return (
    <div 
      className="absolute inset-0 z-0 touch-none pointer-events-auto"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    />
  );
}

export function MobileControls() {
  const setMobileInput = useGameStore(state => state.setMobileInput);
  const [shooting, setShooting] = useState(false);
  const [aiming, setAiming] = useState(false);

  useEffect(() => {
    setMobileInput({ shooting });
  }, [shooting, setMobileInput]);

  useEffect(() => {
    setMobileInput({ aim: aiming });
  }, [aiming, setMobileInput]);

  return (
    <div className="absolute inset-0 pointer-events-none z-50 select-none overflow-hidden">
      {/* Full screen touch area for looking */}
      <TouchLookArea />

      {/* Controls Container */}
      <div className="absolute inset-0 flex justify-between items-end p-8 pb-12 pointer-events-none z-10">
        
        {/* Left Side: Movement */}
        <div className="pointer-events-auto">
          <Joystick 
            label="Movement"
            onMove={(x, y) => setMobileInput({ move: { x, y } })} 
          />
        </div>

        {/* Right Side: Action Buttons (Free Fire Style) */}
        <div className="flex flex-col items-end gap-4 pointer-events-auto">
          
          <div className="flex gap-4 items-end">
            {/* Aim/Scope Button */}
            <button
              className={`w-16 h-16 rounded-full border-2 border-cyan-400 flex items-center justify-center transition-all active:scale-90 ${aiming ? 'bg-cyan-400 text-black' : 'bg-black/40 text-cyan-400'}`}
              onPointerDown={() => setAiming(!aiming)}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>
              </svg>
            </button>

            {/* Jump Button */}
            <button
              className="w-16 h-16 rounded-full border-2 border-white/30 bg-black/40 flex items-center justify-center active:scale-90 active:bg-white/20 transition-all"
              onPointerDown={() => {
                setMobileInput({ jump: true });
                setTimeout(() => setMobileInput({ jump: false }), 100);
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                <path d="m7 15 5-5 5 5"/>
              </svg>
            </button>
          </div>

          {/* Large Fire Button */}
          <button
            className={`w-28 h-28 rounded-full border-4 border-fuchsia-500 flex items-center justify-center transition-all active:scale-95 touch-none ${shooting ? 'bg-fuchsia-500/40' : 'bg-fuchsia-500/10'}`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setShooting(true);
            }}
            onPointerUp={(e) => {
              e.currentTarget.releasePointerCapture(e.pointerId);
              setShooting(false);
            }}
            onPointerCancel={(e) => {
              e.currentTarget.releasePointerCapture(e.pointerId);
              setShooting(false);
            }}
          >
            <div className={`w-20 h-20 rounded-full border-2 border-white/20 flex items-center justify-center ${shooting ? 'bg-fuchsia-400' : 'bg-fuchsia-500'} shadow-[0_0_30px_rgba(232,121,249,0.5)]`}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-black">
                <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
              </svg>
            </div>
          </button>

        </div>
      </div>
    </div>
  );
}
