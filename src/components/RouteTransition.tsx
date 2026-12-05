import React from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/**
 * Subtle, Champagne Gold route progress hairline with zero artificial delays.
 */
export function RouteProgressBar() {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2px] pointer-events-none bg-transparent overflow-hidden"
    >
      <motion.div
        key={pathname}
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: [0, 0.72, 1], opacity: [1, 1, 0] }}
        transition={{ duration: 0.4, times: [0, 0.55, 1], ease: [0.22, 1, 0.36, 1] }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#1C3B2A] via-[#C5A46D] to-[#DFC492]"
      />
    </div>
  );
}

/**
 * Refined enter/exit page transition using AnimatePresence mode="wait".
 */
export function PageTransition({
  routeKey,
  children,
}: {
  routeKey: string;
  children: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }}
    >
      <motion.div
        key={routeKey}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
        transition={{
          duration: prefersReducedMotion ? 0.12 : 0.24,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex-1 flex flex-col will-change-transform"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function PageLoadingFallback() {
  return (
    <div className="flex-1 bg-[#F7F6F0]">
      <div className="bg-[#10291D] py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-3 animate-pulse">
          <div className="h-3 w-28 rounded bg-white/15" />
          <div className="h-9 w-80 max-w-full rounded-lg bg-white/15" />
          <div className="h-4 w-full max-w-lg rounded bg-white/10" />
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        <div className="h-48 rounded-xl bg-[#DCE6D8]/50" />
        <div className="h-48 rounded-xl bg-[#DCE6D8]/50" />
        <div className="h-48 rounded-xl bg-[#DCE6D8]/50" />
      </div>
    </div>
  );
}
