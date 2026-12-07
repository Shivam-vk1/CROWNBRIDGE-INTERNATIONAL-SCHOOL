import React, { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/**
 * Synchronously resets viewport scroll position to the very top across browsers.
 */
export function resetScrollToTop() {
  if (typeof window === 'undefined') return;
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  } catch {
    window.scrollTo(0, 0);
  }
  if (document.documentElement) {
    document.documentElement.scrollTop = 0;
  }
  if (document.body) {
    document.body.scrollTop = 0;
  }
}

/**
 * Subtle Deep Burgundy top route indicator with zero artificial loading delays.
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
        transition={{ duration: 0.38, times: [0, 0.55, 1], ease: [0.22, 1, 0.36, 1] }}
        className="h-full w-full origin-left bg-[#651F2D]"
      />
    </div>
  );
}

function EnteringPageShell({
  children,
  prefersReducedMotion,
}: {
  children: React.ReactNode;
  prefersReducedMotion: boolean | null;
}) {
  useLayoutEffect(() => {
    resetScrollToTop();
  }, []);

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0, transition: { duration: 0.1 } }
          : { opacity: 0, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }
      }
      transition={{
        duration: prefersReducedMotion ? 0.14 : 0.36,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="flex-1 flex flex-col will-change-transform"
    >
      {children}
    </motion.div>
  );
}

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
      onExitComplete={resetScrollToTop}
    >
      <EnteringPageShell
        key={routeKey}
        prefersReducedMotion={prefersReducedMotion}
      >
        {children}
      </EnteringPageShell>
    </AnimatePresence>
  );
}

export function PageLoadingFallback() {
  return (
    <div className="flex-1 bg-white">
      <div className="bg-[#651F2D] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-3 animate-pulse">
          <div className="h-3 w-28 bg-white/20" />
          <div className="h-9 w-80 max-w-full bg-white/20" />
          <div className="h-4 w-full max-w-lg bg-white/15" />
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        <div className="h-44 bg-[#F4F4F4]" />
        <div className="h-44 bg-[#F4F4F4]" />
        <div className="h-44 bg-[#F4F4F4]" />
      </div>
    </div>
  );
}
