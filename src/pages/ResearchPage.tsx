import { useState } from 'react';
import { ArrowUpRight, ChevronDown, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { PageMeta } from '../components/seo/PageMeta';
import {
  LONG_HORIZON_PROSPECTING_BRIEF,
  RESEARCH_PROGRAMMES,
  RESEARCH_STATUS_FRAMEWORK,
  type ResearchProgramme,
} from '../data/siteContent';
import './Exploration.css';

const statusFilters = RESEARCH_STATUS_FRAMEWORK.map(({ status }) => ({
  status,
  count: RESEARCH_PROGRAMMES.filter(programme => programme.epistemicStatus === status).length,
})).filter(item => item.count);

function ResearchBrief({ programme }: { programme: ResearchProgramme }) {
  return (
    <div className="rv-study-brief" id={programme.id + '-brief'}>
      <div className="rv-study-visual">
        <img alt={programme.image.alt} src={programme.image.src} />
        <span className="micro">{programme.code} &nbsp; / &nbsp; Concept illustration</span>
        <p>{programme.summary}</p>
      </div>
      <div className="rv-study-findings">
        <h4>What we know</h4>
        <p>{programme.establishedBackground}</p>
        <h4>Open questions</h4>
        <ul>{programme.researchQuestions.map(question => <li key={question}>{question}</li>)}</ul>
        <h4>Revatya’s hypothesis</h4>
        <p>{programme.revatyaHypothesis}</p>
        <h4>Proposed design</h4>
        <p>{programme.conceptDesignFocus}</p>
        <h4>How to test it</h4>
        <p>{programme.validationRequirements}</p>
      </div>
    </div>
  );
}

function ResearchIndex({ initialId }: { initialId: string }) {
  const [status, setStatus] = useState('');
  const [expandedIds, setExpandedIds] = useState([initialId]);
  const visible = RESEARCH_PROGRAMMES.filter(programme => !status || programme.epistemicStatus === status);

  return (
    <section className="rv-study-index" id="programmes">
      <div className="rv-study-bar" data-reveal>
        <h2>Programmes <sup aria-live="polite">{String(visible.length).padStart(2, '0')}</sup></h2>
        <div className="rv-study-filter">
          <select
            value={status}
            aria-label="Filter programmes by status"
            onChange={event => {
              setStatus(event.target.value);
              setExpandedIds([]);
            }}
          >
            <option value="">All statuses</option>
            {statusFilters.map(({ status, count }) => (
              <option key={status} value={status}>{status} ({count})</option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </div>
      {visible.map(programme => {
        const expanded = expandedIds.includes(programme.id);
        return (
          <article className="rv-study" key={programme.id} id={programme.id}>
            <h3 data-reveal="row">
              <button
                className="rv-study-trigger"
                type="button"
                aria-expanded={expanded}
                aria-controls={expanded ? programme.id + '-brief' : undefined}
                onClick={() => setExpandedIds(ids => expanded
                  ? ids.filter(id => id !== programme.id)
                  : [...ids, programme.id]
                )}
              >
                <span className="micro">{programme.code}</span>
                <img alt="" src={programme.image.src} loading="lazy" />
                <span className="rv-study-name">{programme.title}</span>
                <span className="rv-study-status">{programme.epistemicStatus}</span>
                <Plus strokeWidth={1.5} aria-hidden="true" />
              </button>
            </h3>
            {expanded && <ResearchBrief programme={programme} />}
          </article>
        );
      })}
      <details className="rv-study-key">
        <summary>What do the research labels mean? <Plus aria-hidden="true" /></summary>
        <dl>
          {RESEARCH_STATUS_FRAMEWORK.map(item => (
            <div key={item.status}>
              <dt>{item.status}</dt>
              <dd>{item.description}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}

export function ResearchPage() {
  const { hash } = useLocation();
  const { image } = LONG_HORIZON_PROSPECTING_BRIEF;
  return (
    <div className="rv-exploration rv-research">
      <PageMeta pageKey="research" />
      <header className="rv-research-heading">
        <img src="/images/applications/orbital-research-lab.webp" alt="Concept of scientists tending a plant experiment in an orbital laboratory." />
        <div className="page-intro">
          <span className="micro section-kicker">Research</span>
          <h1>The science of<br />living in orbit.</h1>
          <p>How would we keep the air clean, shield people from radiation and make a habitat feel like home? Explore the questions behind Revatya’s city concept.</p>
        </div>
      </header>

      <ResearchIndex key={hash} initialId={hash.slice(1)} />

      <section className="rv-prospect">
        <div className="prospect-photo" data-reveal="image">
          <img src={image.src} alt={image.alt} loading="lazy" />
        </div>
        <div data-reveal="sequence">
          <span className="micro">Long-term research question</span>
          <h2>Could asteroids supply the city?</h2>
          <p>One day, robotic spacecraft could collect material for shielding or fuel. For now, our research asks whether a city could support laboratories, manufacturing and cargo operations using supplies from Earth alone.</p>
        </div>
      </section>
      <section className="rv-field-end" data-reveal="sequence">
        <h2>Contribute to the research.</h2>
        <div>
          <Link className="pill" to="/partners">Partner with us <ArrowUpRight size={18} /></Link>
          <Link className="pill pill--line" to="/join">Share your expertise <ArrowUpRight size={18} /></Link>
        </div>
      </section>
    </div>
  );
}
