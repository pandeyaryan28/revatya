import { useLayoutEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import './motion.css';

// Only stage blocks that started below the fold. A small inset lets motion
// happen in view even during a slow scroll. Never delay a deep link or focus.
function useSectionReveals(pathname: string) {
  useLayoutEffect(() => {
    if (typeof IntersectionObserver !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const inset = Math.min(96, Math.round(window.innerHeight * .1));
    const observer = new IntersectionObserver(entries => {
      for (const { target, boundingClientRect, isIntersecting } of entries) {
        if (!isIntersecting && boundingClientRect.top > 0) {
          target.setAttribute('data-waiting', '');
          continue;
        }
        observer.unobserve(target);
        const waiting = target.hasAttribute('data-waiting');
        target.removeAttribute('data-waiting');
        if (waiting && boundingClientRect.top > 0 && !target.matches(':focus-within, :target')) {
          target.setAttribute('data-arrived', '');
        }
      }
    }, { rootMargin: `0px 0px -${inset}px 0px` });

    const blocks = document.querySelectorAll('[data-reveal]');
    blocks.forEach(block => observer.observe(block));
    return () => {
      observer.disconnect();
      // The footer persists between pages.
      blocks.forEach(block => {
        block.removeAttribute('data-waiting');
        block.removeAttribute('data-arrived');
      });
    };
  }, [pathname]);
}

export function AppLayout() {
  const { pathname, hash, key, state } = useLocation();
  const navigation = useNavigationType();
  useSectionReveals(pathname);

  useLayoutEffect(() => {
    if (navigation === 'REPLACE' && state?.preserveDistrictView) return;
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // Allow views with hash-selected content to mount before positioning the page.
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      const smooth = navigation === 'PUSH' && state?.scrollToSection && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (target) target.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'instant' });
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key, state, navigation]);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content" key={pathname} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
