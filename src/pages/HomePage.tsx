import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Map } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/seo/PageMeta';
import { OrbitHero } from '../components/OrbitHero';
import './story.css';

const neighbourhoods = [
  {
    id: 'shared-environments', title: 'Daily life',
    text: 'Start the day in a private cabin, meet neighbours for breakfast and walk to work through a garden overlooking Earth.',
    src: '/images/blue-hour/cafe-terrace.webp',
    alt: 'Neighbours walk between cafés and homes beneath the blue curve of Earth.',
  },
  {
    id: 'research', title: 'Research',
    text: 'A laboratory in orbit could let researchers study how crystals grow in microgravity and send samples home for comparison.',
    src: '/images/fieldwork/crystal-growth.webp',
    alt: 'A crystal specimen sits between optical instruments as scientists work at nearby benches.',
  },
  {
    id: 'manufacturing', title: 'Industry',
    text: 'A shared workshop could give teams the power, clean space and tools to try making materials that are difficult to produce on Earth.',
    src: '/images/fieldwork/metal-printing.webp',
    alt: 'A precision metal printer forms curved blades on a turbine wheel in an orbital workshop.',
  },
  {
    id: 'orbital-port', title: 'Transport',
    text: 'At the port, a crew could unload fresh supplies and prepare finished experiments for the next flight back to Earth.',
    src: '/images/fieldwork/freight-shuttle.webp',
    alt: 'A cargo crew moves supplies on a tug as a white shuttle passes the port window.',
  },
];

function CityPreview() {
  const [index, setIndex] = useState(0);
  const district = neighbourhoods[index];
  const journey = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLElement>(null);

  // Use the native sticky travel only when the entire preview fits below the header.
  // On shorter screens the same four choices work as an ordinary accordion.
  useEffect(() => {
    const track = journey.current;
    const panel = preview.current;
    if (!track || !panel) return;
    const eligible = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let step = -1;
    let inset = 0;
    const update = () => {
      frame = 0;
      const travel = track.offsetHeight - panel.offsetHeight;
      if (travel <= 0) return;
      const distance = inset - track.getBoundingClientRect().top;
      const next = Math.round((neighbourhoods.length - 1) * Math.min(1, Math.max(0, distance / travel)));
      // An explicit choice stays selected until scrolling crosses a scene boundary.
      if (step !== next) {
        step = next;
        setIndex(next);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      const spare = window.innerHeight - panel.offsetHeight;
      const enabled = eligible.matches && spare >= 115;
      track.toggleAttribute('data-guided', enabled);
      inset = Math.round((spare + 76) / 2);
      panel.style.setProperty('--preview-top', inset + 'px');
      window.removeEventListener('scroll', schedule);
      if (enabled) {
        window.addEventListener('scroll', schedule, { passive: true });
        schedule();
      }
    };
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(panel);
    eligible.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer?.disconnect();
      eligible.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  function choose(next: number) {
    setIndex(next);
    const track = journey.current;
    const panel = preview.current;
    if (!track?.hasAttribute('data-guided') || !panel) return;
    const inset = parseFloat(getComputedStyle(panel).top);
    // Within the pinned view we can align the scroll position without moving the panel.
    if (Math.abs(panel.getBoundingClientRect().top - inset) < 1) {
      const travel = track.offsetHeight - panel.offsetHeight;
      window.scrollBy({ top: track.getBoundingClientRect().top - inset + next * travel / (neighbourhoods.length - 1), behavior: 'instant' });
    }
  }

  return (
    <div className="city-journey" ref={journey}>
      <section className="city-preview" ref={preview} aria-label="Life in the city">
        <div className="city-photo" data-reveal="image">
          <div className="city-stills">
            {neighbourhoods.map(({ src, alt, id }, i) => (
              <img key={id} data-district={id} src={src} alt={alt} aria-hidden={i !== index} loading="lazy" fetchPriority="low" />
            ))}
          </div>
          <Link className="atlas-label" to={`/city-atlas#${district.id}`}><Map size={17} /> View on city atlas</Link>
        </div>
        <div className="city-select">
          <span className="micro section-kicker" data-reveal>The city</span>
          <h2 className="display" data-reveal="follow">A day in orbit.</h2>
          <div className="city-choices">
            {neighbourhoods.map(({ title, id, text }, i) => (
              <div className="city-choice" key={id} data-reveal="row">
                <h3>
                  <button type="button" onClick={() => choose(i)} aria-expanded={i === index}
                    aria-disabled={i === index} aria-controls={'scene-' + id}>
                    <span className="micro">0{i + 1}</span>{title}
                    <span className="choice-icon" aria-hidden="true" />
                  </button>
                </h3>
                <div className="choice-panel" id={'scene-' + id} aria-hidden={i !== index} inert={i !== index}>
                  <div>
                    <p>{text}</p>
                    <Link to={`/city#${id}`}>Explore this district <ArrowUpRight size={16} /></Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function HomePage() {
  return (
    <>
      <PageMeta pageKey="home" />
      <OrbitHero />
      <div className="home-story">
        <section id="overview" className="vision-intro">
          <div className="micro section-kicker" data-reveal>Our vision</div>
          <div data-reveal="sequence">
            <h2 className="display">We know how to reach orbit. <span>What would it take to stay?</span></h2>
            <p className="intro-copy">Think of a city on Earth. Homes, hospitals and factories all use the same roads and power grid. Revatya is researching how eight districts in orbit could share the essentials, from water and electricity to a port for arriving spacecraft.</p>
            <Link className="text-link" to="/city">Inside the city <ArrowRight size={18} /></Link>
          </div>
        </section>
        <CityPreview />
        <section className="ocean-feature">
          <div className="ocean-photo">
            <img src="/images/hero/tide.webp" loading="lazy" alt="Concept for an underwater habitat with connected, pressurised rooms" />
          </div>
          <div data-reveal="sequence">
            <span className="micro section-kicker">The roadmap</span>
            <h2 className="display">Before orbit,<br />the ocean.</h2>
            <p className="intro-copy">An underwater habitat could let a crew spend months testing how to keep air fresh and reuse water while living together far from outside help.</p>
            <Link className="pill" to="/roadmap">View the roadmap <ArrowRight size={18} /></Link>
          </div>
        </section>
        <section className="work-next">
          <div data-reveal="sequence">
            <span className="micro section-kicker">Current work</span>
            <h2 className="display">The research <br />begins here.</h2>
          </div>
          <div data-reveal="sequence">
            <p className="intro-copy">Revatya is in the foundational research phase. We welcome engineers, scientists, architects and partners who can help us test the ideas behind the city.</p>
            <div className="story-actions">
              <Link className="pill" to="/research">Explore research <ArrowRight size={18} /></Link>
              <Link className="pill pill--line" to="/partners">Work with us <ArrowUpRight size={18} /></Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
