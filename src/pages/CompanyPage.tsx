import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageMeta } from '../components/seo/PageMeta';
import { COMPANY_CONTACT_INFO } from '../data/siteContent';
import './company.css';

const documents = {
  privacy: {
    heading: 'Privacy notice.',
    intro: 'This notice explains what happens when you contact Revatya or introduce your work through this website.',
    sections: [
      ['What you share', 'We collect the information you enter, including your name, email address and message. Depending on the form, this can also include your organisation, field of work, location, availability and links you provide.'],
      ['How we use it', 'We use these details to review your enquiry, consider a possible collaboration and reply to you. We do not sell, rent or trade contact lists.'],
      ['Sending and storing your message', 'We use Guild Orbit to route enquiries to our team. Where enabled, Google Cloud Firestore also stores submissions in a collection that blocks public access to saved messages. The forms do not save a copy of your message in your browser’s local storage.'],
      ['Contact us', 'If you have a question about the information you shared or would like to request a correction or deletion, please email us.'],
    ],
  },
  terms: {
    heading: 'Terms of use.',
    intro: 'Please keep these limits in mind when reviewing Revatya’s plans, research questions and illustrations.',
    sections: [
      ['Concepts and illustrations', 'The city, its districts and the development roadmap describe potential designs. Illustrations and film sequences show what a future habitat might look like. They do not show operating facilities.'],
      ['Commercial possibilities', 'The applications on this site need technical, economic, safety and regulatory review. They do not establish revenue or guarantee a commercial outcome. Nothing here constitutes an offer to sell or a solicitation to buy securities, financial instruments or commercial contracts.'],
      ['Underwater testing', 'An underwater facility could help us investigate selected aspects of life in a sealed habitat. It cannot establish performance under microgravity, vacuum, orbital radiation or launch loads.'],
      ['Confidential information', 'Keep export-controlled data, classified material and proprietary trade secrets out of website forms. If a non-disclosure agreement is necessary, please mention that in your first enquiry.'],
    ],
  },
};

export function LegalPage({ type }: { type: keyof typeof documents }) {
  const { heading, sections, intro } = documents[type];
  return (
    <article className="legal-page">
      <PageMeta pageKey={type} />
      <header className="page-intro">
        <div className="micro section-kicker">Revatya</div>
        <h1 className="display">{heading}</h1>
        <p className="intro-copy">{intro}</p>
      </header>
      <div className="legal-text">
        {sections.map(([label, body]) => (
          <section key={label} data-reveal>
            <h2>{label}</h2>
            <p>{body}</p>
          </section>
        ))}
        <a className="text-link" href={COMPANY_CONTACT_INFO.mailto}>{COMPANY_CONTACT_INFO.email} <ArrowRight size={18} /></a>
      </div>
    </article>
  );
}

const features = {
  insights: {
    label: 'Publications',
    heading: 'Research notes.',
    body: 'Our first technical briefs are in preparation. In the meantime, explore the questions, proposed designs and testing methods behind our eight research programmes.',
    action: 'Browse research', path: '/research#programmes', image: '/images/fieldwork/research-notes.webp',
    alt: 'An open notebook shows detailed sketches of the orbital ring alongside a scale model and drafting tools.',
  },
  updates: {
    label: 'Project updates',
    heading: 'Where we are.',
    body: 'Revatya is in its first phase of research. We’re studying what an orbital city would need, from the water each resident uses to the cost of delivering supplies. We’ll share milestones here as the work progresses.',
    action: 'See the current phase', path: '/roadmap#stage-01', image: '/images/roadmap/stage-01-foundational-research.webp',
  },
  missing: {
    label: 'Error 404',
    heading: 'Page not found.',
    body: 'The address may be incorrect or the page may have moved.',
    action: 'Back to home', path: '/', image: '/images/hero/daybreak.webp',
  },
};

export function CompanyPage({ type }: { type: keyof typeof features }) {
  const feature = features[type];
  return (
    <section className="company-page">
      {type === 'missing' ?
        <PageMeta title="Page not found · Revatya" path="/404" description={feature.body} /> :
        <PageMeta pageKey={type} />}
      <div className="page-intro">
        <span className="micro section-kicker">{feature.label}</span>
        <h1 className="display">{feature.heading}</h1>
        <p className="intro-copy">{feature.body}</p>
        <Link className="pill" to={feature.path}>{feature.action}<ArrowRight size={18} /></Link>
      </div>
      <img src={feature.image} alt={'alt' in feature ? feature.alt : ''} data-reveal />
    </section>
  );
}
