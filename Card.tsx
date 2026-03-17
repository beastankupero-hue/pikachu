import React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      ref={ref}
      className={cn(
        "rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-md p-6 shadow-xl",
        className
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";
