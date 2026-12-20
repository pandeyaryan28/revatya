import { Fragment } from 'react';
import { ArrowDown, ArrowUpRight, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { PageMeta } from '../components/seo/PageMeta';
import { ROADMAP_STAGES, type RoadmapStage } from '../data/siteContent';
import './Exploration.css';

const outlines: Record<string, { label: string; overview: string }> = {
  'stage-01': {
    label: 'Foundational research',
    overview: 'Start with what a city would need. How much water could be recovered? How often would cargo need to arrive? Who would use the laboratories, and at what cost?',
  },
  'stage-02': {
    label: 'Developing an underwater city',
    overview: 'An underwater habitat could help us test how people, equipment and shared utilities work together in isolation. Radiation, microgravity and the vacuum of space need separate tests.',
  },
  'stage-03': {
    label: 'System prototypes',
    overview: 'Build individual systems and test them in conditions closer to space. A docking seal, for instance, must survive repeated use and extreme changes in temperature.',
  },
  'stage-04': {
    label: 'First orbital node',
    overview: 'Connect a small set of modules in low Earth orbit. The first platform would need to receive cargo, keep crews safe and supply power and cooling to working laboratories.',
  },
  'stage-05': {
    label: 'Expansion toward a city',
    overview: 'Add homes, laboratories and industrial districts as demand grows. Each new district would need to connect to existing utilities while keeping the rest of the city running.',
  },
};

function PhaseDetail({ phase }: { phase: RoadmapStage }) {
  return (
    <section className="rv-phase-detail" id={phase.id + '-info'} aria-labelledby={phase.id}>
      <div data-reveal="sequence">
        <h2 className="micro">{phase.number} &nbsp; / &nbsp; {phase.status}</h2>
        <p className="rv-phase-overview">{outlines[phase.id].overview}</p>
      </div>
      <div className="rv-phase-notes" data-reveal="follow">
        <details open>
          <summary>Areas of work <Plus aria-hidden="true" /></summary>
          <ul>{phase.workstreams.map(item => <li key={item}>{item}</li>)}</ul>
        </details>
        <details>
          <summary>What this phase depends on <Plus aria-hidden="true" /></summary>
          <ul>{phase.dependencies.map(item => <li key={item}>{item}</li>)}</ul>
        </details>
        <details>
          <summary>What would count as success? <Plus aria-hidden="true" /></summary>
          <p>{phase.exitCriteria}</p>
        </details>
      </div>
    </section>
  );
}

export function RoadmapPage() {
  const { hash } = useLocation();
  const selected = ROADMAP_STAGES.find(phase => '#' + phase.id === hash) ?? ROADMAP_STAGES[0];

  return (
    <div className="rv-exploration rv-roadmap">
      <PageMeta pageKey="roadmap" />
      <header className="rv-map-heading">
        <div className="page-intro">
          <span className="micro section-kicker">Development roadmap</span>
          <h1>From Earth to&nbsp;orbit.</h1>
        </div>
        <p>We’re researching what a city in orbit would need. Each of the four proposed phases that follow depends on evidence from the one before it.</p>
      </header>

      <div
        className="rv-phase-gallery"
        style={{ gridTemplateColumns: ROADMAP_STAGES.map(item => item === selected ? '2.5fr' : '1fr').join(' ') }}
      >
        {ROADMAP_STAGES.map(phase => {
          const active = phase === selected;
          return (
            <Fragment key={phase.id}>
              <Link
                className="rv-phase"
                id={phase.id}
                to={'#' + phase.id}
                aria-current={active ? 'location' : undefined}
                aria-label={phase.number + ' · ' + outlines[phase.id].label + ' · ' + phase.status}
              >
                <img src={phase.image.src} alt="" />
                <span className="rv-phase-top">
                  <span className="micro">{phase.number}</span>
                  {active ? <ArrowDown aria-hidden="true" /> : <Plus aria-hidden="true" />}
                </span>
                <span className="rv-phase-name">{outlines[phase.id].label}</span>
              </Link>
              {active && <PhaseDetail phase={phase} />}
            </Fragment>
          );
        })}
      </div>

      <section className="rv-field-end" data-reveal="sequence">
        <h2>Where the work begins.</h2>
        <Link className="pill" to="/research">Explore the research <ArrowUpRight size={18} /></Link>
      </section>
    </div>
  );
}
