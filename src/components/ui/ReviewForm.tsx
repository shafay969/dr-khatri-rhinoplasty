import { FormEvent, useRef, useState } from 'react';

export default function ReviewForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'uncertain'>('idle');
  const [length, setLength] = useState(0);
  const enabled = import.meta.env.VITE_REVIEW_FORM_ENABLED === 'true';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || status === 'sending' || status === 'uncertain') return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    if (!String(fields.get('review') || '').trim()) return;
    const body = new URLSearchParams();
    fields.forEach((value, key) => { if (typeof value === 'string') body.append(key, value); });
    setStatus('sending');
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('/', {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(), signal: controller.signal,
      });
      if (!response.ok) { setStatus('error'); return; }
      form.reset();
      setLength(0);
      setStatus('sent');
    } catch {
      // A lost response cannot establish whether the provider stored a submission.
      setStatus('uncertain');
    } finally {
      window.clearTimeout(timer);
    }
  }

  return (
    <section id="share-your-experience" className="editorial-section review-section" aria-labelledby="review-heading">
      <div className="editorial-container review-layout">
        <div>
          <p className="editorial-eyebrow">Your experience matters</p>
          <h2 id="review-heading" className="editorial-heading">Share your<br />experience.</h2>
          <p className="editorial-body">Tell us about your experience with Dr. Khatri and the practice. Positive feedback and suggestions for improvement are equally welcome.</p>
          <p className="review-small">Your message goes to the practice privately. We only publish a review with your permission, after checking it for personal information. You can ask the practice to remove a published review.</p>
        </div>
        <form ref={formRef} name="patient-feedback" method="POST" action="/" data-netlify="true" data-netlify-honeypot="website" onSubmit={submit} className="review-form" aria-describedby="review-privacy">
          <input type="hidden" name="form-name" value="patient-feedback" />
          <input type="hidden" name="consent-version" value="2026-12-16" />
          <p hidden><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label></p>
          <fieldset disabled={!enabled || status === 'sending' || status === 'sent' || status === 'uncertain'}>
            <div className="review-fields">
              <label htmlFor="review-name">Display name <span>(first name or initials)</span>
                <input id="review-name" name="display-name" type="text" required maxLength={40} autoComplete="off" />
              </label>
              <label htmlFor="review-rating">Your rating <span>(optional)</span>
                <select id="review-rating" name="rating" defaultValue="">
                  <option value="">Prefer not to rate</option>
                  {[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} {value === 1 ? 'star' : 'stars'}</option>)}
                </select>
              </label>
            </div>
            <label htmlFor="review-message">Your review
              <textarea id="review-message" name="review" required minLength={10} maxLength={1500} rows={5} aria-describedby="review-privacy review-count" onChange={event => setLength(event.target.value.length)} />
            </label>
            <div className="review-help"><p id="review-privacy">Please leave out phone numbers, addresses, medical records and other private details. This form is for feedback, not medical advice or urgent care.</p><span id="review-count">{length}/1500</span></div>
            <label className="review-checkbox"><input name="processing-consent" type="checkbox" required value="yes" /><span>I agree that the practice may receive and store my feedback using Netlify Forms and email.</span></label>
            <label className="review-checkbox"><input name="publication-consent" type="checkbox" value="yes" /><span>You may publish my review and display name on this website. Leave unchecked to keep my feedback private.</span></label>
            <button type="submit" className="editorial-button" disabled={!enabled || status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send my feedback'}</button>
          </fieldset>
          {!enabled && <p className="review-small" role="status">Preview only. Feedback submissions will open after the practice activates this form.</p>}
          <div aria-live="polite" aria-atomic="true">
            {status === 'sent' && <p className="review-feedback" role="status">Thank you. Your feedback has been received privately. It will not appear on the website automatically.</p>}
            {status === 'error' && <p className="review-feedback" role="alert">We could not accept your feedback. Please try again later.</p>}
            {status === 'uncertain' && <p className="review-feedback" role="alert">We could not confirm receipt. To avoid sending twice, please contact the practice before trying again.</p>}
          </div>
          <noscript><p className="review-small">Please enable JavaScript to send feedback through this form.</p></noscript>
        </form>
      </div>
    </section>
  );
}
