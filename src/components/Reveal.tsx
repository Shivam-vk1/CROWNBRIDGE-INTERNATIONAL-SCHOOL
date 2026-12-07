import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  scale?: boolean;
}

/**
 * Lightweight, compositor-only scroll reveal powered by native IntersectionObserver.
 * Triggers once per section, prevents layout shift, and respects prefers-reduced-motion.
 */
export default function Reveal({
  children,
  className = '',
  delay = 0,
  y = 14,
  scale = false,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (typeof window.IntersectionObserver === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof window.IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -28px 0px',
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [visible]);

  const delayMs = Math.max(0, Math.round(delay * 1000));

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      data-reveal-scale={scale ? 'true' : undefined}
      style={
        {
          '--cb-reveal-delay': `${delayMs}ms`,
          '--cb-reveal-y': `${y}px`,
        } as React.CSSProperties
      }
      className={`cb-reveal ${className}`.trim()}
    >
      {children}
    </div>
  );
}
