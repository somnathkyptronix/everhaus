import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const PageLoader: React.FC = () => {
  const [visible, setVisible] = useState(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return false;
    return !sessionStorage.getItem('passivhaus_loaded_once');
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('passivhaus_loaded_once', '1');
      setVisible(false);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[120] bg-forest text-ivory flex flex-col items-center justify-center pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col items-center gap-5"
          >
            <svg width="46" height="46" viewBox="0 0 36 36" fill="none">
              <motion.path
                d="M5 30V13L18 6L31 13V30"
                stroke="#F5F3EE"
                strokeWidth="1.4"
                strokeDasharray="100"
                initial={{ strokeDashoffset: 100 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.65, ease: 'easeInOut' }}
              />
              <motion.path
                d="M12.5 30V18H23.5V30"
                stroke="#C1AD91"
                strokeWidth="1.4"
                strokeDasharray="60"
                initial={{ strokeDashoffset: 60 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
              />
              <line x1="2" y1="30" x2="34" y2="30" stroke="#F5F3EE" strokeWidth="1.4" />
            </svg>
            <div className="text-center">
              <div className="font-heading text-base tracking-[0.42em] text-ivory">
                PASSIVHAUS
              </div>
              <div className="text-[10px] tracking-[0.36em] uppercase text-ivory/75 mt-1">
                Micro Homes
              </div>
            </div>
            <div className="text-[10px] tracking-[0.26em] uppercase text-oak">
              Designed for Life. Built for Tomorrow.
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
