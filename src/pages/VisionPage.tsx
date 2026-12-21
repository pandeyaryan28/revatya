import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { PageMeta } from '../components/seo/PageMeta';
import { VISION_CONTENT } from '../data/siteContent';
import './story.css';

export function VisionPage() {
  return (
    <>
      <PageMeta pageKey="vision" />
      <section className="story-hero vision-hero">
        <img src="/images/blue-hour/quiet-court.webp" alt="Residents read and talk around an olive tree in a courtyard overlooking Earth at night." fetchPriority="high" />
        <div className="page-intro">
          <span className="section-kicker micro">Our vision</span>
          <h1 className="display">A place to<br />call home.</h1>
          <p className="intro-copy">Imagine finishing a shift in a lab, walking home through a garden and watching the sun rise over Earth. That’s the ordinary day we’re designing for.</p>
          <Link className="pill" to="/city">Explore the city <ArrowRight size={18} /></Link>
        </div>
      </section>
      <section className="story-chapter">
        <span className="section-kicker micro" data-reveal>Connected neighbourhoods</span>
        <div>
          <h2 className="display" data-reveal="follow">One port. Many destinations.</h2>
          <div className="chapter-copy">
            <p data-reveal>Step off a shuttle at the port. One walkway leads to a laboratory, another to a greenhouse. Across the concourse, neighbours are meeting for breakfast.</p>
            <p data-reveal>Behind these different destinations, the city would share power, water and cooling. A new laboratory could connect to those services and send samples back to Earth through the same port.</p>
          </div>
          <Link className="text-link" to="/applications" data-reveal>See six possible uses <ArrowRight size={18} /></Link>
        </div>
      </section>
      <div className="vision-frame" data-reveal="image">
        <img src={VISION_CONTENT.problemWeAreExploring.image.src} alt={VISION_CONTENT.problemWeAreExploring.image.alt} loading="lazy" />
      </div>
      <section className="story-chapter principles">
        <span className="section-kicker micro" data-reveal>Design principles</span>
        <div>
          <h2 className="display" data-reveal="follow">What shapes the city.</h2>
          {VISION_CONTENT.principles.map(principle => (
            <details key={principle.number} data-reveal="row">
              <summary><span className="micro">{principle.number}</span>{principle.title} <Plus size={21} /></summary>
              <p>{principle.description}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="story-end" data-reveal="sequence"><h2>Follow the work from Earth to orbit.</h2>
        <Link className="pill" to="/roadmap">View the roadmap <ArrowUpRight size={18} /></Link>
      </section>
    </>
  );
}
