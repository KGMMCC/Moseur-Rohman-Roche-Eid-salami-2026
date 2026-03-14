import React from 'react';
import { motion } from 'motion/react';
import { SalamiSubmission } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { Heart, Sparkles } from 'lucide-react';

export const SalamiCard: React.FC<{ submission: SalamiSubmission }> = ({ submission }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -5, scale: 1.02 }}
      className="glass-card p-8 rounded-[2rem] relative overflow-hidden group"
    >
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl group-hover:bg-sky-500/10 transition-colors" />
      
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-500/20 to-sky-300/20 flex items-center justify-center border border-white/10">
            <Heart size={20} className="text-sky-400 group-hover:fill-sky-400 transition-all" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-sky-100 tracking-tight">{submission.senderName}</h3>
            <p className="text-[10px] uppercase tracking-widest text-sky-400 font-bold">
              {formatDistanceToNow(submission.createdAt.toDate())} ago
            </p>
          </div>
        </div>
        <div className="bg-sky-500/10 px-4 py-2 rounded-2xl border border-sky-500/20 backdrop-blur-md">
          <span className="text-sky-300 font-black text-lg">৳{submission.amount}</span>
        </div>
      </div>
      
      {submission.message && (
        <div className="relative mb-6">
          <div className="absolute -left-2 top-0 text-sky-500/20 text-4xl font-serif">"</div>
          <p className="text-sky-50/90 italic leading-relaxed pl-4 text-sm md:text-base">
            {submission.message}
          </p>
        </div>
      )}
      
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${submission.paymentMethod === 'bkash' ? 'bg-pink-500' : 'bg-orange-500'}`} />
          <span className="text-[10px] uppercase tracking-widest text-sky-500/60 font-bold">
            Verified via {submission.paymentMethod}
          </span>
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <Sparkles size={14} className="text-sky-500/40" />
        </div>
      </div>
    </motion.div>
  );
};
