import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { COMPANY_SOCIAL_LINKS, COMPANY_CONTACT_INFO, MAIN_NAVIGATION } from '../../data/siteContent';
import { RevatyaLogo } from '../ui/RevatyaLogo';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main" data-reveal="sequence">
        <div className="footer-identity">
          <RevatyaLogo />
          <a className="footer-email" href={COMPANY_CONTACT_INFO.mailto}>{COMPANY_CONTACT_INFO.email}</a>
        </div>
        <nav aria-label="Explore">
          <h2 className="micro">Explore</h2>
          {MAIN_NAVIGATION.slice(0,4).map(link => <Link key={link.href} to={link.href}>{link.label}</Link>)}
          <Link to="/city-atlas">City Atlas</Link>
        </nav>
        <nav aria-label="Company">
          <h2 className="micro">Company</h2>
          <Link to="/research">Research</Link>
          <Link to="/insights">Publications</Link>
          <Link to="/updates">Updates</Link>
          <Link to="/partners">Partners</Link>
          <Link to="/join">Join Revatya</Link>
        </nav>
        <nav aria-label="Connect">
          <h2 className="micro">Connect</h2>
          <Link to="/contact">Get in touch</Link>
          <a href={COMPANY_SOCIAL_LINKS.linkedin.url} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} /></a>
          <a href={COMPANY_SOCIAL_LINKS.x.url} target="_blank" rel="noopener noreferrer">X <ArrowUpRight size={14} /></a>
        </nav>
        <button className="round-button to-top" type="button" aria-label="Back to top" onClick={() => {
          document.querySelector<HTMLElement>('.masthead a')?.focus({ preventScroll: true });
          window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        }}><ArrowUp size={20} /></button>
      </div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} Revatya</span>
        <span>City designs and imagery are conceptual.</span>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms of use</Link>
      </div>
    </footer>
  );
}
