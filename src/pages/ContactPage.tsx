import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PageMeta } from '../components/seo/PageMeta';
import { COMPANY_CONTACT_INFO, COMPANY_SOCIAL_LINKS, CONTACT_CONTENT, PARTNERS_CONTENT } from '../data/siteContent';
import { submitContactInquiry } from '../lib/submissions';
import { EnquiryForm, identityFields } from './EnquiryForm';

function ContactLinks() {
  const [status, setStatus] = useState<'copied' | 'error' | null>(null);
  const { email, mailto } = COMPANY_CONTACT_INFO;

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(null), 2800);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="enquiry-links">
      <div className="enquiry-email">
        <a href={mailto}>{email}</a>
        <button
          type="button"
          onClick={copyEmail}
          aria-label="Copy email address"
          title={status === 'copied' ? 'Copied to clipboard' : 'Copy email address'}
        >
          {status === 'copied' ? <Check size={17} /> : <Copy size={16} />}
        </button>
        <span aria-live="polite">
          {status === 'copied' && 'Copied'}
          {status === 'error' && 'Select the address to copy it manually.'}
        </span>
      </div>
      <div className="enquiry-social">
        <a href={COMPANY_SOCIAL_LINKS.linkedin.url} target="_blank" rel="noopener noreferrer" aria-label="Revatya on LinkedIn">
          LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
        </a>
        <a href={COMPANY_SOCIAL_LINKS.x.url} target="_blank" rel="noopener noreferrer" aria-label="Revatya on X">
          X <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [params] = useSearchParams();
  const pathway = PARTNERS_CONTENT.pathways.find((item) => item.id === params.get('pathway'));
  const partner = params.get('source') === 'partners' || !!pathway;
  const query = params.get('category')?.trim().toLowerCase().replace(/-/g, ' ');
  const category = (query && CONTACT_CONTENT.enquiryTypes.find((item) => item.toLowerCase().includes(query)))
    || pathway?.enquiryCategoryValue || 'General enquiry';

  return (
    <section className="enquiry-page enquiry-contact">
      <PageMeta pageKey="contact" />
      <div className="enquiry-intro page-intro">
        <p className="enquiry-label">{partner ? 'Partnerships' : 'Contact'}</p>
        <h1>Start a<br /> conversation.</h1>
        <p className="enquiry-copy">
          {partner
            ? 'Tell us what your team is working on and where you see an opportunity to collaborate.'
            : 'Have a question about our plans for a city in orbit, or an idea for working together? We’d love to hear from you.'}
        </p>
        <ContactLinks />
      </div>
      <EnquiryForm
        page="contact"
        button={CONTACT_CONTENT.submitButton}
        fields={[
          { name: 'category', type: 'select', label: 'Enquiry type', options: CONTACT_CONTENT.enquiryTypes, initialValue: category },
          ...identityFields,
          { name: 'organisation', label: 'Organisation', optional: true, half: true, maxLength: 200, placeholder: 'Company or institution', autoComplete: 'organization' },
          { name: 'sourcePage', label: 'Supporting link', type: 'url', optional: true, half: true, maxLength: 200, placeholder: 'https://', autoComplete: 'url' },
          { name: 'message', type: 'textarea', label: 'Message', placeholder: 'Describe your question or proposal…' },
        ]}
        submit={({ fullName, email, category, organisation, sourcePage, message }) =>
          submitContactInquiry({
            fullName, email, category, organisation, sourcePage, message,
            consent: true,
            originatingPage: partner ? 'Partners Page' : 'Contact Page',
            pathwayId: pathway?.id,
          })
        }
      />
    </section>
  );
}

export default ContactPage;
