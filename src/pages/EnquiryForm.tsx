import { useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COMPANY_CONTACT_INFO, CONTACT_CONTENT } from '../data/siteContent';
import type { SubmissionResult } from '../lib/submissions';
import './enquiry.css';

interface Field {
  name: string;
  label: string;
  type?: 'email' | 'url' | 'textarea' | 'select';
  options?: readonly string[];
  initialValue?: string;
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  optional?: boolean;
  half?: boolean;
}

interface EnquiryFormProps {
  page: 'contact' | 'join';
  fields: Field[];
  button: string;
  submit: (values: Record<string, string>) => Promise<SubmissionResult>;
}

const messages = CONTACT_CONTENT.validationMessages;

export const identityFields: Field[] = [
  {
    name: 'fullName', label: 'Full name', placeholder: 'Your full name',
    autoComplete: 'name', maxLength: 120, half: true,
  },
  {
    name: 'email', label: 'Email address', placeholder: 'you@organisation.com',
    type: 'email', autoComplete: 'email', maxLength: 180, half: true,
  },
];

function validate(field: Field, value: string) {
  if (!value && field.optional) return;
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return messages.email;
  }
  if (field.type === 'url') {
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' || url.protocol === 'http:') return;
    } catch {
      // Show the same guidance for malformed and unsupported links.
    }
    return 'Enter a web address beginning with https:// or http://.';
  }
  if (field.type === 'textarea' && value.length < 10) {
    return field.name === 'message'
      ? messages.message + ' Use at least 10 characters.'
      : 'Please write at least 10 characters.';
  }
  if (field.type === 'select' && !field.options?.includes(value)) {
    return field.name === 'category' ? messages.enquiryType : 'Please select an option.';
  }
  if (!value) return messages.name;
}

export function EnquiryForm({ page, fields, button, submit }: EnquiryFormProps) {
  const [state, setState] = useState<'ready' | 'sending' | 'sent' | 'failed'>('ready');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const panel = useRef<HTMLDivElement>(null);
  const sending = state === 'sending';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const values: Record<string, string> = {};
    const issues: Record<string, string> = {};
    for (const field of fields) {
      const value = String(data.get(field.name) ?? '').trim();
      values[field.name] = value;
      const error = validate(field, value);
      if (error) issues[field.name] = error;
    }
    setErrors(issues);
    const [firstIssue] = Object.keys(issues);
    if (firstIssue) {
      setState('ready');
      const control = form.elements.namedItem(firstIssue);
      if (control instanceof HTMLElement) control.focus();
      return;
    }

    setState('sending');
    try {
      const result = await submit(values);
      // A local fallback alone does not mean the team has received the message.
      if (result.ok && (result.storageMode === 'firestore' || result.guildOrbitSuccess)) {
        setState('sent');
        panel.current?.focus();
      } else {
        setState('failed');
      }
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="enquiry-panel" tabIndex={-1} ref={panel} data-reveal="follow">
      {state === 'sent' ? (
        <div className="enquiry-receipt" role="status">
          <Check size={32} strokeWidth={1.3} aria-hidden="true" />
          <h2>{page === 'join' ? 'Thank you for introducing your work.' : 'Enquiry received.'}</h2>
          <p>
            {page === 'join'
              ? 'We’ll be in touch if a research project matches your experience.'
              : 'Thank you for getting in touch. We’ll use the email you provided to follow up.'}
          </p>
          <button type="button" className="pill pill--line" onClick={() => {
            setState('ready');
            panel.current?.focus();
          }}>
            {page === 'join' ? 'Submit another introduction' : 'Send another enquiry'}
            <ArrowUpRight size={18} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate aria-label={button} aria-busy={sending}>
          <fieldset className="enquiry-fields" disabled={sending}>
            {fields.map((field) => {
              const { name, type, options, initialValue } = field;
              const id = page + '-' + name;
              const error = errors[name];
              const common = {
                id,
                name,
                required: !field.optional,
                'aria-invalid': !!error,
                'aria-describedby': error ? id + '-error' : undefined,
                onChange: () => {
                  if (error) setErrors((current) => ({ ...current, [name]: '' }));
                },
              };

              return (
                <div key={id} className={field.half ? 'enquiry-field half' : 'enquiry-field'}>
                  <label htmlFor={id}>
                    {field.label}{field.optional && <span> (optional)</span>}
                  </label>
                  {type === 'select' ? (
                    <div className="enquiry-select">
                      <select {...common} key={initialValue} defaultValue={initialValue}>
                        {options?.map((option) => <option key={option}>{option}</option>)}
                      </select>
                      <ChevronDown size={18} aria-hidden="true" />
                    </div>
                  ) : type === 'textarea' ? (
                    <textarea
                      {...common}
                      rows={page === 'join' ? 2 : 4}
                      placeholder={field.placeholder}
                      maxLength={5000}
                    />
                  ) : (
                    <input
                      {...common}
                      type={type || 'text'}
                      autoComplete={field.autoComplete}
                      placeholder={field.placeholder}
                      maxLength={field.maxLength}
                    />
                  )}
                  {error && <p role="alert" id={id + '-error'} className="enquiry-error">{error}</p>}
                </div>
              );
            })}
          </fieldset>
          {state === 'failed' && (
            <p className="enquiry-error" role="alert">
              We couldn’t confirm delivery. Try again or email us at{' '}
              <a href={COMPANY_CONTACT_INFO.mailto}>{COMPANY_CONTACT_INFO.email}</a>.
            </p>
          )}
          <div className="enquiry-submit">
            <button type="submit" disabled={sending} className="pill">
              {sending ? 'Sending…' : button}
              <ArrowUpRight size={18} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <p>
              By sending, you agree that Revatya may store your details and contact you about your
              message. <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</Link>
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
