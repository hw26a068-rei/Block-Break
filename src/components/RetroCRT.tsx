/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';

interface RetroCRTProps {
  children: React.ReactNode;
}

export const RetroCRT: React.FC<RetroCRTProps> = ({ children }) => {
  return (
    <div className="relative w-full max-w-4xl mx-auto rounded-[32px] md:rounded-[40px] overflow-hidden bg-white/[0.03] backdrop-blur-xl border border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7),0_0_50px_rgba(168,85,247,0.08)] select-none">
      
      {/* Curved Glass Reflection / Dynamic Sheen effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.02] to-white/[0.05] pointer-events-none z-10" />

      {/* Screen Container with subtle glass tinting */}
      <div className="relative p-5 md:p-8 text-slate-100 font-sans overflow-hidden flex flex-col min-h-[580px]">
        
        {/* Semi-transparent scanline texture for high-tech terminal vibe */}
        <div 
          className="absolute inset-0 pointer-events-none z-10 opacity-6 bg-linear-[to_bottom,rgba(255,255,255,0),rgba(255,255,255,0)_50%,rgba(0,0,0,0.5)_50%,rgba(0,0,0,0.5)]"
          style={{ backgroundSize: '100% 3px' }}
        />

        {/* Dynamic ambient color shifting behind child component */}
        <div className="absolute inset-0 pointer-events-none z-0 bg-radial-[circle_at_50%_40%] from-purple-500/5 via-blue-500/3 to-transparent" />

        {/* Soft phosphor focus aura */}
        <div className="absolute inset-0 pointer-events-none z-10 shadow-[inset_0_0_60px_rgba(59,130,246,0.08)]" />

        {/* Main Content inside cabinet */}
        <div className="relative z-10 flex-1 flex flex-col">
          {children}
        </div>
      </div>

      {/* Cyber/Arcade status ribbon at the bottom */}
      <div className="h-8 bg-white/5 border-t border-white/5 flex items-center justify-between px-6 text-[9px] text-zinc-400 tracking-[0.25em] font-mono select-none uppercase">
        <span>★ MULTI-SYSTEM RETRO ★</span>
        <span className="text-purple-400 font-bold tracking-widest animate-pulse">GLASS PORTAL // RENDER ACTIVE</span>
        <span>NEO-TOKYO AP-V2.4</span>
      </div>
    </div>
  );
};
