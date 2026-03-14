import React from 'react';
import { motion } from 'motion/react';
import { Moon, Star, Sparkles } from 'lucide-react';

export const MoonDecoration = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
    animate={{ opacity: 1, scale: 1, rotate: 0 }}
    transition={{ duration: 1.5, ease: "easeOut" }}
    className="absolute top-10 right-10 text-sky-300 drop-shadow-[0_0_15px_rgba(125,211,252,0.5)]"
  >
    <Moon size={80} fill="currentColor" className="animate-float" />
  </motion.div>
);

export const StarsDecoration = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    {[...Array(20)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0 }}
        animate={{ 
          opacity: [0.2, 0.8, 0.2],
          scale: [1, 1.2, 1],
        }}
        transition={{ 
          duration: 2 + Math.random() * 3, 
          repeat: Infinity,
          delay: Math.random() * 5 
        }}
        className="absolute text-sky-200"
        style={{
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
        }}
      >
        <Star size={Math.random() * 10 + 5} fill="currentColor" />
      </motion.div>
    ))}
  </div>
);

export const LanternDecoration = ({ className }: { className?: string }) => (
  <motion.div
    animate={{ rotate: [ -2, 2, -2 ] }}
    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    className={className}
  >
    <div className="w-12 h-20 bg-sky-600 rounded-t-full rounded-b-lg relative border-2 border-sky-400 shadow-[0_0_20px_rgba(14,165,233,0.4)]">
      <div className="absolute inset-2 bg-sky-300/30 rounded-t-full animate-pulse-soft" />
      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-1 h-4 bg-sky-400" />
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-sky-800" />
    </div>
  </motion.div>
);
