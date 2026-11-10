import { useEffect } from 'react';

// Congela el scroll del body (menus moviles, modales, lightbox).
export function useLockBodyScroll(locked = false) {
  useEffect(() => {
    if (!locked) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = original; };
  }, [locked]);
}