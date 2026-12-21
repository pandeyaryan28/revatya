import { useRef, useState, type Touch } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/seo/PageMeta';
import { HOME_CONTENT } from '../data/siteContent';
import { DistrictExplorer } from './DistrictExplorer';
import './orbital.css';

const views = [
  {
    ...HOME_CONTENT.cityConcept.perspectives[2],
    name: 'Commons',
    description: 'Imagine a short walk home from the lab, a garden shared with neighbours and the Earth passing beneath your window.',
  },
  {
    ...HOME_CONTENT.cityConcept.perspectives[0],
    name: 'Exterior',
    description: 'Eight districts would share a port, power and life support. Each new module could connect to the same network as the city grows.',
  },
  {
    ...HOME_CONTENT.cityConcept.perspectives[1],
    name: 'Cutaway',
    description: 'A train could run beneath homes and gardens. On a separate deck below, crews could reach the pipes and cables that serve the neighbourhood.',
  },
];

export function CityPage() {
  const [activeView, setActiveView] = useState(0);
  const touch = useRef<Touch | null>(null);
  const move = (step: number) => setActiveView(view => (view + step + views.length) % views.length);

  return (
    <div className="orbital">
      <PageMeta pageKey="city" />
      <section
        className="orbital-gallery"
        aria-label="City concept views"
        aria-roledescription="carousel"
        onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchEnd={event => {
          if (!touch.current) return;
          const dx = event.changedTouches[0].clientX - touch.current.clientX;
          const dy = event.changedTouches[0].clientY - touch.current.clientY;
          if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) move(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        {views.map(({ id, src, alt }, i) => (
          <img
            key={id}
            data-view={id}
            src={src}
            alt={alt}
            aria-hidden={activeView !== i}
            fetchPriority={i === 0 ? 'high' : 'low'}
            className="orbital-gallery__scene"
          />
        ))}
        <div className="orbital-gallery__intro page-intro">
          <span className="micro section-kicker">Orbital architecture</span>
          <h1>Inside the city.</h1>
          <p aria-live="polite"><span key={activeView}>{views[activeView].description}</span></p>
          <div className="orbital-gallery__actions">
            <Link className="pill" to="#districts" state={{ scrollToSection: true }}>Explore districts <ArrowDown size={18} /></Link>
            <Link className="pill pill--line" to="/city-atlas">City atlas <ArrowUpRight size={18} /></Link>
          </div>
        </div>
        <div
          className="orbital-gallery__switch"
          role="group"
          aria-label="Concept views"
          onKeyDown={event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const step = event.key === 'ArrowRight' ? 1 : -1;
            const next = (activeView + step + views.length) % views.length;
            setActiveView(next);
            event.currentTarget.querySelectorAll('button')[next].focus({ preventScroll: true });
          }}
        >
          {views.map(({ id, name }, i) => (
            <button type="button" key={id} aria-pressed={i === activeView} onClick={() => setActiveView(i)}>
              <span className="orbital-kicker">0{i + 1}</span>
              {name}
            </button>
          ))}
        </div>
      </section>
      <DistrictExplorer />
    </div>
  );
}
