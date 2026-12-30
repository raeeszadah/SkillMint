import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let isRegistered = false;

export function initGSAP() {
  if (typeof window !== 'undefined' && !isRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    isRegistered = true;
  }
  return { gsap, ScrollTrigger };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function safeGSAPAnimation(animationCallback: () => void | gsap.core.Timeline) {
  if (prefersReducedMotion()) {
    // If reduced motion preferred, execute fallback or instant state
    return null;
  }
  return animationCallback();
}
