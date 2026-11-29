'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useReducedMotion } from '../lib/hooks/useReducedMotion';

interface AnimatedCounterProps {
  target: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export default function AnimatedCounter({
  target,
  prefix = '',
  suffix = '',
  duration = 1500,
  className = '',
}: AnimatedCounterProps) {
  const [current, setCurrent] = useState<number>(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    // If reduced motion is preferred, immediately resolve to target
    if (prefersReducedMotion) {
      setCurrent(target);
      return;
    }

    const node = spanRef.current;
    if (!node) return;

    // Fast check: if IntersectionObserver is unsupported or already in view, trigger
    const startAnimation = () => {
      if (hasAnimated) return;
      setHasAnimated(true);

      const startTime = performance.now();
      const startVal = 0;
      let animId: number;

      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / Math.max(duration, 400), 1);
        // Smooth ease-out cubic curve (0.16, 1, 0.3, 1 approximation)
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextVal = Math.round(startVal + (target - startVal) * eased);
        setCurrent(nextVal);

        if (progress < 1) {
          animId = requestAnimationFrame(animate);
        } else {
          setCurrent(target);
        }
      };

      animId = requestAnimationFrame(animate);

      // Failsafe: guarantee resolution to exact target even if tab is backgrounded
      const timer = setTimeout(() => {
        setCurrent(target);
      }, duration + 80);

      return () => {
        cancelAnimationFrame(animId);
        clearTimeout(timer);
      };
    };

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setCurrent(target);
      return;
    }

    // Permissive check: if element is already within viewport on mount, start immediately
    const rect = node.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top <= vh && rect.bottom >= 0) {
      return startAnimation();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          startAnimation();
        }
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px 50px 0px',
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [target, duration, prefersReducedMotion, hasAnimated]);

  return (
    <span
      ref={spanRef}
      className={`inline-block font-mono font-bold tabular-nums tracking-tight ${className}`}
      style={{ fontVariantNumeric: 'tabular-nums' }}
      aria-label={`${prefix}${target}${suffix}`}
    >
      {prefix}
      {(prefersReducedMotion ? target : current).toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}
