import { useEffect, useRef, useState } from 'react';
import TimePicker from './TimePicker';
import { business } from '../../data/business';

const live = import.meta.env.VITE_APPOINTMENT_REQUESTS_ENABLED === 'true';
export default function ConsultationPreview() {
  const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
  const latest = new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10);
  const [step, setStep] = useState<'schedule' | 'details' | 'receipt'>('schedule');
  const heading = useRef<HTMLHeadingElement>(null);
  const focusStep = useRef(false);
  useEffect(() => {
    if (focusStep.current) heading.current?.focus();
  }, [step]);

  function goTo(next: typeof step) {
    focusStep.current = true;
    setStep(next);
  }

  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<'idle'|'sending'|'error'>('idle');
  const [requestId, setRequestId] = useState('');
  const reset = () => {setDay('');setTime('');setName('');setPhone('');setQuery('');setConsent(false);setState('idle');setRequestId('');goTo('schedule');};
  const whatsappMessage = [
    "Hello Dr. Khatri, I'd like to arrange an online consultation.",
    `Name: ${name.trim()}`,
    `Phone: ${phone}`,
    `Preferred: ${day} at ${time} Pakistan time`,
    `Booking question: ${query.trim() || 'None supplied'}`,
  ].join('\n');
  const whatsappHref = `https://wa.me/${business.telephone.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`;
  const request = async () => {
    if (!live) {goTo('receipt');return;}
    const id=requestId || crypto.randomUUID();setRequestId(id);
    setState('sending');
    try {
      const response=await fetch('/.netlify/functions/appointment-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId:id,name:name.trim(),phone,query:query.trim(),date:day,time,consent,website:''})});
      const result=await response.json();
      if (!response.ok || result.status!=='received') throw new Error('not received');
      goTo('receipt');
    } catch {setState('error');}
  };
  const scheduled = day >= today && day <= latest && time;
  const ready = scheduled && name.trim().length >= 2 && phone.replace(/\D/g, '').length >= 7 && /^[+\d ()-]{7,24}$/.test(phone) && consent;

  if (step === 'receipt') {
    return (
      <div className="booking-form booking-receipt">
        <h2 ref={heading} tabIndex={-1}>{live ? 'Details received' : 'Continue in WhatsApp'}</h2>
        <p>{live ? 'Dr. Khatri will contact you to confirm.' : 'Send your details in WhatsApp. Your appointment time will be agreed directly with Dr. Khatri.'}</p>
        {!live && <a className="editorial-button" id="booking-whatsapp-handoff" href={whatsappHref} target="_blank" rel="noopener noreferrer">Open WhatsApp with my details</a>}
        <button type="button" className="booking-back" onClick={() => goTo('details')}>Edit details</button>
        <button type="button" className="booking-back" onClick={reset}>Start Again</button>
      </div>
    );
  }

  return (
    <div data-booking-channel={live ? 'email' : 'whatsapp'}>
      <ol className="booking-progress" aria-label="Booking steps">
        <li aria-current={step === 'schedule' ? 'step' : undefined}><span aria-hidden="true">{step === 'details' ? '✓' : '1'}</span>Schedule</li>
        <li aria-current={step === 'details' ? 'step' : undefined}><span aria-hidden="true">2</span>Your details</li>
      </ol>
      <form className="booking-form" onSubmit={event => {
        event.preventDefault();
        if (step === 'schedule' && scheduled) goTo('details');
        if (step === 'details' && ready && state === 'idle') void request();
      }}>
        <h2 ref={heading} tabIndex={-1}>{step === 'schedule' ? 'Choose a date and time' : 'How can we reach you?'}</h2>
        {step === 'schedule' ? (
          <>
            <div className="booking-schedule">
              <label>Preferred date<input id="appointment-date" type="date" onClick={event => {
                try { event.currentTarget.showPicker?.(); } catch { /* The native calendar remains available. */ }
              }} required min={today} max={latest} value={day} onChange={e=>setDay(e.target.value)} /></label>
              <TimePicker value={time} onChange={setTime} />
            </div>
            <div className="booking-actions"><button className="editorial-button" type="submit" disabled={!scheduled}>Continue <span aria-hidden="true">→</span></button></div>
          </>
        ) : (
          <>
            <p className="booking-selection">{day} · {time} Pakistan time</p>
            {!live && <p className="booking-demo-note">Next, open WhatsApp to review and send your details.</p>}
            <fieldset disabled={state !== 'idle'}>
              <label>Full name<input id="appointment-name" required maxLength={100} autoComplete={live?'name':'off'} value={name} onChange={e=>setName(e.target.value)} /></label>
              <label>Phone number with country code<input id="appointment-phone" type="tel" required maxLength={24} autoComplete={live?'tel':'off'} value={phone} onChange={e=>setPhone(e.target.value)} /></label>
              <label>Booking question (optional)<input maxLength={300} value={query} onChange={e=>setQuery(e.target.value)} placeholder="For example, how do I join the call?" /></label>
              <small>Please keep medical details for the consultation.</small>
              <label className="booking-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} />{live ? 'I agree to be contacted about this consultation.' : 'I agree to share my name, phone number, preferred time and booking question with Dr. Khatri through WhatsApp.'}</label>
            </fieldset>
            {state === 'error' ? (
              <p role="alert">Receipt could not be confirmed. Please contact the practice below.</p>
            ) : (
              <div className="booking-actions">
                <button type="button" className="booking-back" disabled={state === 'sending'} onClick={() => goTo('schedule')}>Back</button>
                <button id="request-appointment" className="editorial-button" disabled={!ready || state === 'sending'} type="submit">{state === 'sending' ? 'Sending…' : 'Book your consultation now'}</button>
              </div>
            )}
          </>
        )}
      </form>
    </div>
  );
}
