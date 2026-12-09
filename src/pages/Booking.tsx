import ConsultationPreview from '../components/booking/ConsultationPreview';
import SEO from '../components/layout/SEO';
import { business } from '../data/business';
import { WHATSAPP_URL, PHONE_DISPLAY } from '../data/contact';

export default function Booking() {
  return (
    <div className="consultation-page">
      <SEO title="Online Consultation | Dr. Vijay Khatri Karachi" description="Book your online consultation with Dr. Vijay Khatri. Choose a preferred date and time and Dr. Khatri will contact you to confirm." path="/booking" />
      <section className="editorial-container booking-layout" aria-labelledby="booking-heading">
        <div className="consultation-intro">
          <h1 id="booking-heading">Book your consultation now</h1>
          <p>Online with Dr. Vijay Khatri. He’ll contact you to confirm your time.</p>
        </div>
        <div className="consultation-contact">
          <ConsultationPreview />
          <p className="booking-help">Questions? <a id="booking-submit-btn" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a> or <a id="booking-call-now" href={`tel:${business.telephone}`}>call {PHONE_DISPLAY}</a>.</p>
        </div>
      </section>
    </div>
  );
}
