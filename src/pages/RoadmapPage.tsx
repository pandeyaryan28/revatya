import { useRef, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { PageMeta } from '../components/seo/PageMeta';
import { ROADMAP_STAGES, type RoadmapStage } from '../data/siteContent';
import { useScrollSection } from '../hooks/useScrollSection';
import './Exploration.css';

const outlines: Record<string, { label: string; topic: string; overview: string }> = {
  'stage-01': {
    label: 'Foundational research',
    topic: 'Research',
    overview: 'We’re studying how a city could sustain its residents in orbit, from how much water a crew could reuse to how often cargo would need to arrive from Earth.',
  },
  'stage-02': {
    label: 'Developing an underwater city',
    topic: 'Underwater city',
    overview: 'Beneath the sea, crews could live and work in connected habitats. They would test how well shared air, water and power systems support daily life far from outside help.',
  },
  'stage-03': {
    label: 'System prototypes',
    topic: 'Prototypes',
    overview: 'The next step would take individual parts into conditions closer to space. A docking seal, for example, has to stay airtight through repeated use and extreme temperature changes.',
  },
  'stage-04': {
    label: 'First orbital platform',
    topic: 'First platform',
    overview: 'A small group of modules in low Earth orbit could receive its first crews and cargo. Shared power and cooling would let researchers run experiments in the adjoining laboratories.',
  },
  'stage-05': {
    label: 'Expansion toward a city',
    topic: 'Orbital city',
    overview: 'As more people arrive, new districts could connect to the same utilities. Residents could walk from home to a laboratory or workshop and meet friends in a garden overlooking Earth.',
  },
};

function PhaseDetail({ phase, eager }: { phase: RoadmapStage; eager: boolean }) {
  const { label, overview } = outlines[phase.id];
  return (
    <section className="rv-phase-detail" id={phase.id} aria-labelledby={phase.id + '-heading'}>
      <div className="rv-phase-photo">
        <img src={phase.image.src} alt={phase.image.alt} loading={eager ? 'eager' : 'lazy'} />
      </div>
      <div data-reveal="sequence">
        <span className="micro">{phase.number} · {phase.status}</span>
        <h2 id={phase.id + '-heading'}>{label}</h2>
        <p>{overview}</p>
      </div>
    </section>
  );
}

export function RoadmapPage() {
  const { hash } = useLocation();
  const gallery = useRef<HTMLDivElement>(null);
  const initial = Math.max(0, ROADMAP_STAGES.findIndex(phase => '#' + phase.id === hash));
  const { current } = useScrollSection(gallery, initial);

  return (
    <div className="rv-exploration rv-roadmap">
      <PageMeta pageKey="roadmap" />
      <header className="rv-map-heading">
        <div className="page-intro">
          <span className="micro section-kicker">Development roadmap</span>
          <h1>From Earth to&nbsp;orbit.</h1>
        </div>
        <p>Our research starts on Earth. The four proposed phases that follow trace a path from an underwater habitat to a city in orbit.</p>
      </header>

      <div className="rv-phase-journey">
        <nav
          aria-label="Roadmap phases"
          className="rv-phase-index"
          style={{ '--phase-count': ROADMAP_STAGES.length, '--current-phase': current } as CSSProperties}
        >
          {ROADMAP_STAGES.map((phase, index) => (
            <Link
              key={phase.id}
              to={'#' + phase.id}
              state={{ scrollToSection: true }}
              aria-current={index === current ? 'location' : undefined}
              aria-label={phase.number + ' · ' + outlines[phase.id].label + ' · ' + phase.status}
            >
              <span className="micro">{phase.number.slice(-2)}</span>
              <span>{outlines[phase.id].topic}</span>
            </Link>
          ))}
        </nav>
        <div ref={gallery} className="rv-phase-gallery">
          {ROADMAP_STAGES.map((phase, index) => (
            <PhaseDetail key={phase.id} phase={phase} eager={index === initial} />
          ))}
        </div>
      </div>

      <section className="rv-field-end" data-reveal="sequence">
        <h2>Where the work begins.</h2>
        <Link className="pill" to="/research">Explore the research <ArrowUpRight size={18} /></Link>
      </section>
    </div>
  );
}
