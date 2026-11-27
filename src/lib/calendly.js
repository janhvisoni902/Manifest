export const CALENDLY_URL = 'https://calendly.com/aishwarya-soni/aishwarya-soni?month=2026-10';

/**
 * Opens the Calendly popup widget without navigating away from the current page.
 */
export function openCalendly(url = CALENDLY_URL) {
  if (typeof window === 'undefined') return;

  // Append any stored UTM attribution parameters
  let targetUrl = url;
  try {
    const storedUtm = sessionStorage.getItem('utmData');
    if (storedUtm) {
      const utmObj = JSON.parse(storedUtm);
      const params = new URLSearchParams();
      Object.entries(utmObj).forEach(([k, v]) => {
        if (v) params.append(k, v);
      });
      const query = params.toString();
      if (query) {
        targetUrl += (targetUrl.includes('?') ? '&' : '?') + query;
      }
    }
  } catch {
    /* ignore */
  }

  if (window.Calendly && typeof window.Calendly.initPopupWidget === 'function') {
    window.Calendly.initPopupWidget({ url: targetUrl });
  } else {
    // Dynamically load Calendly widget script if not already present
    const existingScript = document.querySelector('script[src*="calendly.com/assets/external/widget.js"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => {
        window.Calendly?.initPopupWidget({ url: targetUrl });
      }, { once: true });
    } else {
      const script = document.createElement('script');
      script.src = 'https://assets.calendly.com/assets/external/widget.js';
      script.async = true;
      script.onload = () => {
        window.Calendly?.initPopupWidget({ url: targetUrl });
      };
      document.body.appendChild(script);
    }
  }
}
