import { ScrollTrigger } from 'gsap/ScrollTrigger';

let debouncedTimer = null;

export function debouncedRefresh(delayMs = 150) {
  if (debouncedTimer) clearTimeout(debouncedTimer);
  debouncedTimer = setTimeout(() => {
    if (window.lenis?.dimensions) window.lenis.dimensions.resize();
    ScrollTrigger.refresh();
  }, delayMs);
}

export function initGlobalRefreshListeners() {
  if (typeof window === 'undefined') return () => {};

  const handleRefresh = () => debouncedRefresh(150);

  window.addEventListener('resize', handleRefresh);
  window.addEventListener('orientationchange', handleRefresh);
  window.addEventListener('fullscreenchange', handleRefresh);
  window.addEventListener('load', handleRefresh);

  if (document.fonts) {
    document.fonts.ready.then(() => debouncedRefresh(150));
  }

  return () => {
    window.removeEventListener('resize', handleRefresh);
    window.removeEventListener('orientationchange', handleRefresh);
    window.removeEventListener('fullscreenchange', handleRefresh);
    window.removeEventListener('load', handleRefresh);
  };
}
