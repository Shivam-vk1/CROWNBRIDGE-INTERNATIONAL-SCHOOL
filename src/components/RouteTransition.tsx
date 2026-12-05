import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';

export function RouteProgressBar() {
  const { pathname } = useLocation();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setProgress(35);

    const t1 = window.setTimeout(() => setProgress(78), 70);
    const t2 = window.setTimeout(() => setProgress(100), 180);
    const t3 = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 340);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] pointer-events-none bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#4A992D] via-[#78C73B] to-[#9BE14B] origin-left transition-[transform,opacity] duration-200 ease-out"
        style={{
          transform: `scaleX(${progress / 100})`,
          opacity: progress === 100 ? 0.6 : 1,
        }}
      />
    </div>
  );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
}

export function PageLoadingFallback() {
  return (
    <div className="flex-1 bg-[#FBFDF9]">
      <div className="bg-[#F4F8F0] border-b border-[#E3ECE0] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-3 animate-pulse">
          <div className="h-3 w-28 rounded bg-[#DCE8D4]" />
          <div className="h-8 w-72 max-w-full rounded-lg bg-[#D3E3C8]" />
          <div className="h-4 w-full max-w-lg rounded bg-[#E2ECDC]" />
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        <div className="h-44 rounded-2xl bg-[#EFF4EB]" />
        <div className="h-44 rounded-2xl bg-[#EFF4EB]" />
        <div className="h-44 rounded-2xl bg-[#EFF4EB]" />
      </div>
    </div>
  );
}
