import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PageMeta } from '../components/seo/PageMeta';
import { JOIN_CONTENT } from '../data/siteContent';
import { submitJoinInterest } from '../lib/submissions';
import { EnquiryForm, identityFields } from './EnquiryForm';

export function JoinPage() {
  const [params] = useSearchParams();

  return (
    <section className="enquiry-page enquiry-join">
      <PageMeta pageKey="join" />
      <div className="enquiry-intro page-intro">
        <p className="enquiry-label">
          {params.get('source') === 'partners' ? 'Individual contributors' : 'Join Revatya'}
        </p>
        <h1>Join the<br /> research.</h1>
        <p className="enquiry-copy">
          How would you keep a habitat breathing, move cargo or design a home in orbit?
          Tell us which problem you’d like to tackle and where your experience fits.
        </p>
        <p className="enquiry-note">
          Use this form to propose a research collaboration. We don’t list paid positions here.
        </p>
        <Link to="/research" className="enquiry-research">
          Explore our research <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <EnquiryForm
        page="join"
        button={JOIN_CONTENT.ctaLabel}
        fields={[
          ...identityFields,
          { name: 'discipline', label: 'Primary discipline', type: 'select', options: JOIN_CONTENT.contributionAreas },
          { name: 'location', label: 'Location or time zone', optional: true, half: true, placeholder: 'City or time zone', maxLength: 500 },
          { name: 'portfolioUrl', label: 'Portfolio or research link', optional: true, half: true, type: 'url', placeholder: 'https://', maxLength: 500 },
          { name: 'experienceSummary', label: 'Relevant experience', type: 'textarea', placeholder: 'Tell us about your work, projects or publications…' },
          { name: 'interestStatement', label: 'Specific problem or focus', type: 'textarea', placeholder: 'Which question would you like to investigate?' },
          { name: 'availability', label: 'How would you like to contribute?', type: 'select', options: JOIN_CONTENT.formats },
        ]}
        submit={({ fullName, email, discipline, experienceSummary, portfolioUrl, location, interestStatement, availability }) =>
          submitJoinInterest({
            fullName, email, discipline, experienceSummary, portfolioUrl, location, interestStatement, availability,
            consent: true,
          })
        }
      />
    </section>
  );
}

export default JoinPage;
