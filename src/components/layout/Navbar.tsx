import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { MAIN_NAVIGATION } from '../../data/siteContent';
import { RevatyaLogo } from '../ui/RevatyaLogo';
import { BackgroundFilm } from './BackgroundFilm';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 38);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => { setOpen(false); }, [location]);
  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia('(min-width: 1051px)');
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        toggle.current?.focus();
      }
    };
    document.documentElement.classList.add('nav-open');
    desktop.addEventListener('change', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('nav-open');
      desktop.removeEventListener('change', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className={`masthead${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <RevatyaLogo />
      <div className="mast-actions">
        <BackgroundFilm menuOpen={open} />
        <Link className="pill pill--line mast-cta" to="/contact">Get in touch <ArrowUpRight size={17} /></Link>
        <button className="menu-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open} aria-controls="site-links" onClick={() => setOpen(v => !v)} ref={toggle}>
          <span className="hamburger" aria-hidden="true" />
        </button>
      </div>
      <nav id="site-links" className="mast-nav" aria-label="Main navigation">
        {MAIN_NAVIGATION.map((link) => (
          <NavLink to={link.href} key={link.href}>
            {link.label}<ArrowUpRight className="menu-arrow" size={22} />
          </NavLink>
        ))}
        <Link className="mobile-link" to="/join">Join Revatya <ArrowUpRight size={22} /></Link>
        <Link className="mobile-link" to="/contact">Get in touch <ArrowUpRight size={22} /></Link>
      </nav>
    </header>
  );
}
