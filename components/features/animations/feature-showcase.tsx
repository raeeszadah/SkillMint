'use client';

import { useEffect, useRef } from 'react';
import { initGSAP, prefersReducedMotion } from '@/lib/utils/gsap';

export function FeatureShowcase({ children }: { children: React.ReactNode }) {
  const showcaseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const { gsap } = initGSAP();
    const el = showcaseRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scale: 0.96, opacity: 0.8 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
          },
        }
      );
    }, showcaseRef);

    return () => ctx.revert();
  }, []);

  return <div ref={showcaseRef}>{children}</div>;
}
