let lockCount = 0;

/**
 * Reference-counted page scroll lock.
 * Safe when multiple modals/menus overlap or when window.lenis is not yet initialized.
 */
export function lockScroll() {
  lockCount += 1;
  if (lockCount === 1 && typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden';
    window.lenis?.stop();
  }
}

export function unlockScroll() {
  if (lockCount > 0) {
    lockCount -= 1;
  }
  if (lockCount === 0 && typeof document !== 'undefined') {
    document.body.style.overflow = '';
    window.lenis?.start();
  }
}
