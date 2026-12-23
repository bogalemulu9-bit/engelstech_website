import { useState, type FormEvent } from 'react';
import { api, ApiError } from '../lib/api';

export type LeadType = 'CONTACT' | 'DEMO' | 'QUOTE' | 'PARTNER' | 'CAREER' | 'SUPPORT';

const TYPE_LABEL: Record<LeadType, string> = {
  CONTACT: 'General question',
  DEMO: 'Request a demo',
  QUOTE: 'Request a quotation',
  PARTNER: 'Partnership',
  CAREER: 'Careers / internship',
  SUPPORT: 'Technical support',
};

/** One form for contact, demo, quotation, partner, career and support requests. Saved to the database. */
export function LeadForm({ defaultType = 'CONTACT', subject = '', lockType = false }: { defaultType?: LeadType; subject?: string; lockType?: boolean }) {
  const [form, setForm] = useState({ type: defaultType, name: '', email: '', phone: '', organization: '', subject, message: '', website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setErrors({});
    try {
      await api('/public/leads', { method: 'POST', body: { ...form, source: window.location.pathname } });
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
        setErrors(Object.fromEntries(err.fields.map((f) => [f.field, f.message])));
      } else setErrorMsg('Could not send. Please check your connection or call 0911 723 914.');
    }
  }

  if (status === 'sent') {
    return (
      <div className="notice ok" role="status">
        Thank you, {form.name.split(' ')[0]}. We received your request and will contact you soon. For urgent help, call or WhatsApp 0911 723 914.
      </div>
    );
  }

  const field = (id: keyof typeof form, label: string, props: Record<string, unknown> = {}) => (
    <div className="field">
      <label htmlFor={`lead-${id}`}>{label}</label>
      <input id={`lead-${id}`} className="input" value={form[id]} onChange={set(id)} aria-invalid={!!errors[id]} {...props} />
      {errors[id] && <p className="field-error">{errors[id]}</p>}
    </div>
  );

  return (
    <form className="form" onSubmit={submit} noValidate>
      {!lockType && (
        <div className="field">
          <label htmlFor="lead-type">What do you need?</label>
          <select id="lead-type" className="select" value={form.type} onChange={set('type')}>
            {(Object.keys(TYPE_LABEL) as LeadType[]).map((k) => <option key={k} value={k}>{TYPE_LABEL[k]}</option>)}
          </select>
        </div>
      )}
      <div className="grid-2" style={{ gap: 16 }}>
        {field('name', 'Your name *', { autoComplete: 'name', required: true })}
        {field('organization', 'Organization', { autoComplete: 'organization' })}
        {field('phone', 'Phone', { autoComplete: 'tel', inputMode: 'tel', placeholder: '09…' })}
        {field('email', 'Email', { autoComplete: 'email', type: 'email' })}
      </div>
      {field('subject', 'Product or topic')}
      <div className="field">
        <label htmlFor="lead-message">Message *</label>
        <textarea id="lead-message" className="textarea" value={form.message} onChange={set('message')} aria-invalid={!!errors.message} required />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>
      <input className="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
      {status === 'error' && <div className="notice err" role="alert">{errorMsg}</div>}
      <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>Give an email or a phone number so we can reply. We only use your details to answer this request.</p>
      <button className="btn btn-primary" disabled={status === 'sending'} style={{ justifySelf: 'start' }}>
        {status === 'sending' ? 'Sending…' : 'Send request'} <span className="arrow" aria-hidden="true">→</span>
      </button>
    </form>
  );
}
