import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom IntersectionObserver hook for scroll-triggered animations.
 * Mirrors routeeg.com's lightweight zero-dependency motion architecture:
 * - Respects prefers-reduced-motion
 * - Fires once per element by default for crisp 60fps performance
 */
export function useScrollReveal({
  threshold = 0.12,
  rootMargin = '0px 0px -60px 0px',
  once = true,
} = {}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  useEffect(() => {
    const node = ref.current;
    if (!node || isVisible) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setIsVisible(false);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once, isVisible]);

  return [ref, isVisible];
}

/**
 * Smooth ease-out counter animation triggered when visible.
 * Matches Route's animated KPI stats (6+, 48+, etc.).
 */
export function useCountUp(endValue, isVisible, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isVisible) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setValue(endValue);
      return;
    }

    let frameId = null;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * endValue));

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [endValue, isVisible, duration]);

  return value;
}

/**
 * Interactive 3D Pointer-Tracking Tilt + Dynamic Spotlight Glint hook.
 * Recreates Route's signature CourseCard desktop pointer-tilt interaction.
 */
export function useTiltCard({ maxRotate = 5, scale = 1.01 } = {}) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);

  const handlePointerMove = useCallback(
    (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      const node = cardRef.current;
      if (!node) return;

      const rect = node.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);

      rafRef.current = requestAnimationFrame(() => {
        const rotateX = (0.5 - y) * (maxRotate * 2);
        const rotateY = (x - 0.5) * (maxRotate * 2);
        node.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`;
        node.style.setProperty('--glint-x', `${(x * 100).toFixed(1)}%`);
        node.style.setProperty('--glint-y', `${(y * 100).toFixed(1)}%`);
        node.style.setProperty('--glint-opacity', '1');
      });
    },
    [maxRotate, scale]
  );

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const node = cardRef.current;
    if (!node) return;
    node.style.transform = '';
    node.style.setProperty('--glint-opacity', '0');
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return {
    cardRef,
    tiltHandlers: {
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
    },
  };
}

/**
 * Smart Scroll Direction Hook (for Route-style hide-on-scroll-down / show-on-scroll-up Navbar
 * and Back-to-Top visibility).
 */
export function useScrollDirection(showBackToTopThreshold = 500) {
  const [scrollState, setScrollState] = useState({
    isScrolled: false,
    isHidden: false,
    showBackToTop: false,
    activeSection: '',
  });
  const lastY = useRef(0);

  useEffect(() => {
    let ticking = false;
    const sectionIds = ['tracks', 'why-us', 'roadmap', 'projects', 'instructor', 'faq'];

    const update = () => {
      const y = window.scrollY || 0;
      const delta = y - lastY.current;
      const isScrolled = y > 24;
      const showBackToTop = y > showBackToTopThreshold;

      let isHidden = false;
      if (y > 160 && delta > 8) {
        isHidden = true;
      } else if (delta < -6 || y <= 140) {
        isHidden = false;
      }

      // Active section tracking
      let activeSection = '';
      const triggerY = 180;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerY) {
            activeSection = sectionIds[i];
            break;
          }
        }
      }

      lastY.current = y;
      setScrollState((prev) => {
        if (
          prev.isScrolled === isScrolled &&
          prev.showBackToTop === showBackToTop &&
          prev.activeSection === activeSection &&
          (Math.abs(delta) <= 6 || prev.isHidden === isHidden)
        ) {
          return prev;
        }
        return {
          isScrolled,
          isHidden: Math.abs(delta) > 6 ? isHidden : prev.isHidden,
          showBackToTop,
          activeSection,
        };
      });

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, [showBackToTopThreshold]);

  return scrollState;
}
