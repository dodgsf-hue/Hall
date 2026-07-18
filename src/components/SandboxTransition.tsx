import React from 'react';
import { motion } from 'motion/react';
import { useSandbox } from '../context/SandboxContext';
import { cn } from '../lib/utils';

export default function SandboxTransition() {
  const { isTransitioning, isSandboxActive } = useSandbox();

  if (!isTransitioning) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-zinc-950"
    >
      {/* Dust particles effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight,
              opacity: 0 
            }}
            animate={{ 
              y: [null, Math.random() * -100],
              opacity: [0, 0.5, 0],
              scale: [0, 1, 0]
            }}
            transition={{ 
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              ease: "linear"
            }}
            className={cn(
              "absolute w-1 h-1 rounded-full",
              isSandboxActive ? "bg-emerald-500/20" : "bg-amber-500/40"
            )}
          />
        ))}
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center space-y-4 relative z-10"
      >
        <div className={cn(
          "w-16 h-16 rounded-full border-2 border-t-transparent animate-spin mx-auto",
          isSandboxActive ? "border-emerald-500" : "border-amber-500"
        )} />
        <div>
          <h2 className="text-xl font-bold tracking-tighter text-zinc-100 uppercase">
            {isSandboxActive ? "Exiting Sandbox" : "Entering Sandbox"}
          </h2>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">
            Initializing {isSandboxActive ? "Live" : "Isolated"} Environment...
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
