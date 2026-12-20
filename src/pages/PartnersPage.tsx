import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { PageMeta } from '../components/seo/PageMeta';
import { HOME_CONTENT, PARTNERS_CONTENT } from '../data/siteContent';
import './story.css';

export function PartnersPage() {
  return (
    <>
      <PageMeta pageKey="partners" />
      <section className="story-hero partner-hero">
        <img src={HOME_CONTENT.collaboration.image.src} alt={HOME_CONTENT.collaboration.image.alt} />
        <div className="page-intro">
          <span className="section-kicker micro">Partnerships</span>
          <h1 className="display">Build with<br />Revatya.</h1>
          <p className="intro-copy">We’re looking for partners to help design habitats, test life support systems and find out which industries could benefit from working in orbit.</p>
          <Link className="pill" to="#collaborate" state={{ scrollToSection: true }}>Ways to collaborate <ArrowDown size={18} /></Link>
        </div>
      </section>
      <section id="collaborate" className="partner-links">
        <h2 className="display" data-reveal>Where do you fit in?</h2>
        {PARTNERS_CONTENT.pathways.map((path, i) => {
          const query = new URLSearchParams({ source: 'partners', pathway: path.id, category: path.enquiryCategoryValue });
          return (
            <Link key={path.id} id={path.id} data-reveal="row"
              to={path.id === 'individual-contributors' ? '/join?source=partners' : '/contact?' + query}
              aria-label={path.title + ' · ' + path.ctaLabel}>
              <span className="micro">0{i + 1}</span>
              <h3>{path.title}</h3>
              <p>{path.description}</p>
              <span className="round-button"><ArrowUpRight size={22} /></span>
            </Link>
          );
        })}
      </section>
      <section className="story-end" data-reveal="sequence">
        <h2>Have a different idea?</h2>
        <Link className="pill" to="/contact?source=partners">Get in touch <ArrowUpRight size={18} /></Link>
      </section>
    </>
  );
}
