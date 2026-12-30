'use client';

import { useEffect, useRef } from 'react';
import { initGSAP, prefersReducedMotion } from '@/lib/utils/gsap';

export function ScrollReveal({ children }: { children: React.ReactNode }) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const { gsap, ScrollTrigger } = initGSAP();
    const el = elementRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.from(el, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      });
    }, elementRef);

    return () => ctx.revert();
  }, []);

  return <div ref={elementRef}>{children}</div>;
}
