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
          <p className="intro-copy">Imagine finishing a shift in a lab, walking home through a garden and watching the sun rise over Earth. We want to understand what it would take to make that an ordinary day.</p>
          <Link className="pill" to="/city">Explore the city <ArrowRight size={18} /></Link>
        </div>
      </section>
      <section className="story-chapter">
        <span className="section-kicker micro" data-reveal>Why a city?</span>
        <div>
          <h2 className="display" data-reveal="follow">One port. Many destinations.</h2>
          <div className="chapter-copy">
            <p data-reveal>A laboratory in space needs power, cooling, fresh supplies and a way to send samples home. So does a factory. Today, planning a mission means accounting for every one of those needs.</p>
            <p data-reveal>What if both facilities could plug into the same network? A single port could handle arrivals. One utility system could serve many buildings. A new research team could bring its equipment and connect to the city.</p>
            <p data-reveal>That is the idea behind Revatya. We’re studying where sharing infrastructure could save resources, where it creates risks, and how to keep one failure from affecting an entire city.</p>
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
          <h2 className="display" data-reveal="follow">How we decide.</h2>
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
