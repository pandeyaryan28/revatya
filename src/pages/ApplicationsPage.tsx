import { useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Plus } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useScrollSection } from '../hooks/useScrollSection';
import { PageMeta } from '../components/seo/PageMeta';
import { APPLICATIONS_LIST, RESEARCH_PROGRAMMES, type ApplicationItem } from '../data/siteContent';
import './orbital.css';
import './Exploration.css';

const examples: Record<string, string> = {
  'microgravity-manufacturing': 'In an orbital cleanroom, a team could draw optical fibre from heated glass. Back on Earth, they could test whether it carries light more efficiently than fibre made on the ground.',
  'orbital-port-logistics': 'A port could give multiple operators a place to transfer cargo between vehicles. One crew could unload supplies while another prepares samples for the return flight.',
  'research-experimentation': 'A scientist on Earth could follow an experiment in orbit, adjust its settings and ask a crew member to exchange a sample. A permanent lab could make it easier to repeat that work.',
  'space-resource-utilisation': 'Water from an asteroid could one day supply a habitat or provide the ingredients for propellant. The first step would be to send a robotic probe to find and measure it.',
  'habitation-tourism': 'A private cabin to come home to, a table shared with neighbours and a place to watch Earth turn. These familiar comforts could help crews and visitors settle in for longer stays.',
  'assembly-servicing': 'A telescope too large to fit inside one rocket could travel in sections. Robotic arms could join the segments in orbit and return later to replace a damaged part.',
};

function titleFor(app: ApplicationItem) {
  return app.id === 'microgravity-manufacturing' ? 'Manufacturing in microgravity' : app.title;
}

export function ApplicationsPage() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const readingList = useRef<HTMLDivElement>(null);
  const initial = Math.max(0, APPLICATIONS_LIST.findIndex(app => app.id === hash.slice(1)));
  const { current, previous } = useScrollSection(readingList, initial);
  const active = APPLICATIONS_LIST[current];
  const adjacent = (offset: number) => APPLICATIONS_LIST[(current + offset + APPLICATIONS_LIST.length) % APPLICATIONS_LIST.length];

  return (
    <div className="orbital orbital-apps">
      <PageMeta pageKey="applications" />
      <div className="orbital-apps__intro">
        <div className="page-intro">
          <span className="orbital-kicker">Applications</span>
          <h1>Life and work in orbit.</h1>
        </div>
        <p>From making optical fibre to assembling a telescope, here are six ways people could use a city in orbit.</p>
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
                <div className="orbital-apps__inline" data-reveal="image">
                  <img src={app.image.src} alt={app.image.alt} loading="lazy" />
                </div>
                <span className="orbital-kicker">Application {app.number}</span>
                <h2 data-reveal>{titleFor(app)}</h2>
                <p data-reveal="follow">{examples[app.id]}</p>
                <details className="orbital-notes">
                  <summary>Who could use it <Plus size={19} /></summary>
                  <ul>{app.potentialUsers.map(user => <li key={user}>{user}</li>)}</ul>
                </details>
                {research && <Link className="orbital-text-link" to={`/research#${research.id}`}>{research.title} <ArrowUpRight size={17} /></Link>}
              </article>
            );
          })}
        </div>
      </div>
      <Link className="orbital-next" to="/research" data-reveal>Explore our research <ArrowUpRight strokeWidth={1.3} /></Link>
    </div>
  );
}
