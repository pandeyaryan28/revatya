import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Plus } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PageMeta } from '../components/seo/PageMeta';
import { APPLICATIONS_LIST, RESEARCH_PROGRAMMES, type ApplicationItem } from '../data/siteContent';
import './orbital.css';
import './Exploration.css';

const examples: Record<string, string> = {
  'microgravity-manufacturing': 'Could an optical fibre drawn in orbit outperform one made on Earth? A shared cleanroom could let teams test a batch, bring it home and measure whether the difference justifies the journey.',
  'orbital-port-logistics': 'A port could give multiple operators a place to transfer cargo between vehicles. One crew could unload supplies while another prepares samples for the return flight.',
  'research-experimentation': 'A scientist on Earth could follow an experiment in orbit, adjust its settings and ask a crew member to exchange a sample. A permanent lab could make it easier to repeat that work.',
  'space-resource-utilisation': 'Water from an asteroid could one day supply a habitat or provide the ingredients for propellant. Finding it, extracting it and bringing it to the right orbit are still open problems.',
  'habitation-tourism': 'A longer stay would start well before launch, with medical checks and emergency training. In orbit, crews and visitors would need reliable life support, privacy and a safe way home.',
  'assembly-servicing': 'A telescope too large to fit inside one rocket could travel in sections. Robotic arms could join the segments in orbit and return later to replace a damaged part.',
};

function titleFor(app: ApplicationItem) {
  return app.id === 'microgravity-manufacturing' ? 'Manufacturing in microgravity' : app.title;
}

export function ApplicationsPage() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const readingList = useRef<HTMLDivElement>(null);
  const [{ current, previous }, setSlide] = useState(() => {
    const initial = Math.max(0, APPLICATIONS_LIST.findIndex(app => app.id === hash.slice(1)));
    return { current: initial, previous: initial };
  });
  const active = APPLICATIONS_LIST[current];
  const adjacent = (offset: number) => APPLICATIONS_LIST[(current + offset + APPLICATIONS_LIST.length) % APPLICATIONS_LIST.length];

  // Follow the section next to the photograph without affecting normal scrolling.
  useEffect(() => {
    const articles = Array.from(readingList.current?.children ?? []);
    let frame = 0;
    function update() {
      frame = 0;
      if (!readingList.current?.offsetHeight) return;
      const focalLine = window.innerHeight * 0.52;
      const next = articles.findIndex(article => article.getBoundingClientRect().bottom > focalLine);
      const index = next === -1 ? articles.length - 1 : next;
      setSlide(slide => slide.current === index ? slide : { current: index, previous: slide.current });
    }
    function requestUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(requestUpdate) : null;
    articles.forEach(article => observer?.observe(article));
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  return (
    <div className="orbital orbital-apps">
      <PageMeta pageKey="applications" />
      <div className="orbital-apps__intro">
        <div className="page-intro">
          <span className="orbital-kicker">Applications</span>
          <h1>Life and work in orbit.</h1>
        </div>
        <p>What becomes possible when a laboratory, a factory and a port share the same infrastructure? Revatya is exploring six potential uses for a city in orbit.</p>
      </div>
      <div className="orbital-apps__body">
        <div className="orbital-apps__visual">
          <div className="orbital-apps__viewer">
            {/* Keep the old frame behind the next one until its image loads. */}
            {previous !== current && (
              <img className="orbital-apps__previous" src={APPLICATIONS_LIST[previous].image.src} alt="" loading="lazy" />
            )}
            <img key={active.id} src={active.image.src} alt={active.image.alt}
              onLoad={event => event.currentTarget.classList.add('is-ready')} />
            <div className="orbital-apps__controls">
              <span className="orbital-kicker">{active.number} / 06</span>
              <Link to={`#${adjacent(-1).id}`} aria-label="Previous application"><ArrowLeft size={19} /></Link>
              <Link to={`#${adjacent(1).id}`} aria-label="Next application"><ArrowRight size={19} /></Link>
            </div>
          </div>
          <div className="orbital-picker">
            <select
              aria-label="Jump to an application"
              value={active.id}
              onChange={event => navigate(`#${event.target.value}`)}
            >
              {APPLICATIONS_LIST.map(app => (
                <option key={app.id} value={app.id}>{app.number}　{titleFor(app)}</option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </div>
        </div>
        <div className="orbital-apps__reader" ref={readingList}>
          {APPLICATIONS_LIST.map(app => {
            const research = RESEARCH_PROGRAMMES.find(item => item.id === app.relatedResearchIds[0]);
            return (
              <article key={app.id} id={app.id}>
                <img className="orbital-apps__inline" data-reveal="image" src={app.image.src} alt={app.image.alt} loading="lazy" />
                <span className="orbital-kicker">Application {app.number}</span>
                <h2 data-reveal>{titleFor(app)}</h2>
                <p data-reveal="follow">{examples[app.id]}</p>
                <details className="orbital-notes">
                  <summary>Potential users <Plus size={19} /></summary>
                  <ul>{app.potentialUsers.map(user => <li key={user}>{user}</li>)}</ul>
                </details>
                <details className="orbital-notes">
                  <summary>Infrastructure needed <Plus size={19} /></summary>
                  <ul>{app.dependencies.map(item => <li key={item}>{item}</li>)}</ul>
                </details>
                <details className="orbital-notes">
                  <summary>Open questions <Plus size={19} /></summary>
                  <ul>{app.questionsToInvestigate.map(item => <li key={item}>{item}</li>)}</ul>
                  {research && <Link className="orbital-text-link" to={`/research#${research.id}`}>{research.title} <ArrowUpRight size={17} /></Link>}
                </details>
              </article>
            );
          })}
        </div>
      </div>
      <Link className="orbital-next" to="/research" data-reveal>Explore our research <ArrowUpRight strokeWidth={1.3} /></Link>
    </div>
  );
}
