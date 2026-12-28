import { business } from '../data/business';
import { Link } from 'react-router-dom';
import SEO, { SITE_URL } from '../components/layout/SEO';
import BeforeAfterSlider from '../components/ui/BeforeAfterSlider';
import { ArrowIcon, PhoneIcon } from '../components/ui/ContactIcons';
import { doctorIdentity, DOCTOR_ID } from '../data/identity';
import { testimonials } from '../data/testimonials';
import { teaserPairs } from '../data/gallery';
import ReviewForm from '../components/ui/ReviewForm';

const paths = [
  { number: '01', title: 'Meet your surgeon', body: 'Get to know Dr. Vijay Kumar Khatri and his professional background.', to: '/about' },
  { number: '02', title: 'Explore rhinoplasty in Karachi', body: 'Learn about nose surgery and prepare questions for your consultation.', to: '/rhinoplasty' },
  { number: '03', title: 'Start a conversation', body: 'Contact the practice about an online consultation.', to: '/booking' },
];

export default function Home() {
  return (
    <div className="editorial-home">
      <SEO
        title="Dr. Vijay Khatri | Rhinoplasty Consultations in Karachi"
        description="Dr. Vijay Kumar Khatri offers online rhinoplasty consultations in Karachi, Pakistan. Meet the surgeon, read patient information and contact the practice."
        path="/"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            name: 'Dr. Vijay Khatri — Rhinoplasty Surgeon, Karachi',
            url: SITE_URL,
            about: { '@id': DOCTOR_ID },
          },
          { '@context': 'https://schema.org', ...doctorIdentity },
        ]}
      />
      <section className="home-hero editorial-hero" aria-labelledby="home-heading">
        <div className="editorial-container hero-layout">
          <img className="studio-profile-study" src="/studio/blue-profile-refined-1600.webp" srcSet="/studio/blue-profile-refined-800.webp 800w, /studio/blue-profile-refined-1600.webp 1600w" sizes="100vw" width="1600" height="533" alt="Illustrative AI-generated side profile of a fictional model" fetchPriority="high" />
          <div className="hero-copy">
            <p className="editorial-eyebrow"><span aria-hidden="true" />Dr. Vijay Khatri · Karachi, Pakistan</p>
            <h1 id="home-heading" className="hero-heading">Rhinoplasty{' '}<span className="profile-heading-line">in Karachi.</span></h1>
            <p className="hero-description">Online rhinoplasty consultations. Surgery takes place only at MidCiti Hospital, Karachi.</p>
            <div className="hero-actions">
              <Link to="/booking" id="hero-book-cta" className="editorial-button">Book your consultation now <ArrowIcon /></Link>
              <Link to="/gallery" className="editorial-call">View before &amp; after <ArrowIcon /></Link>
            </div>
            <p className="studio-credentials">{business.credentials.join(' · ')}</p>
            <Link to="/about" className="editorial-text-link hero-about">Get to know Dr. Khatri <ArrowIcon /></Link>
          </div>
        </div>
        <div className="editorial-container">
          <dl className="practice-facts">
            <div><dt>Consultations</dt><dd>Online, wherever you are</dd></div>
            <div><dt>Surgery</dt><dd>MidCiti Hospital, Karachi</dd></div>
            <div><dt>In practice since</dt><dd>{business.practicingSince}</dd></div>
          </dl>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="consultation-heading">
        <div className="editorial-container guidance-layout">
          <div className="guidance-intro">
            <p className="editorial-eyebrow">A considered decision</p>
            <h2 id="consultation-heading" className="editorial-heading">Start with<br />understanding.</h2>
            <p className="editorial-body">Take your time. Get to know the surgeon, explore the information and bring your questions to a consultation.</p>
            <p className="editorial-body">
              Comparing your options? Read{' '}
              <Link to="/blog/how-to-choose-a-rhinoplasty-surgeon-in-karachi" className="font-medium text-charcoal underline underline-offset-4">
                how to choose a rhinoplasty surgeon in Karachi
              </Link>{' '}
              and{' '}
              <Link to="/blog/rhinoplasty-cost-in-karachi-what-drives-the-price" className="font-medium text-charcoal underline underline-offset-4">
                what affects rhinoplasty costs
              </Link>
              .
            </p>
          </div>
          <div className="guidance-links">
            {paths.map(path => <Link key={path.to} to={path.to} className="guidance-link">
              <span className="guidance-number">{path.number}</span>
              <div><h3>{path.title}</h3><p>{path.body}</p></div>
              <ArrowIcon />
            </Link>)}
          </div>
        </div>
      </section>

      <section className="editorial-section gallery-section" aria-label="Before and After Gallery Teaser">
        <div className="editorial-container">
          <div className="editorial-section-header">
            <div><p className="editorial-eyebrow">The patient gallery</p><h2 className="editorial-heading">Before &amp; after</h2></div>
            <Link to="/gallery" id="hero-gallery-cta" className="editorial-text-link">Explore the gallery <ArrowIcon /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {teaserPairs.map(pair => <BeforeAfterSlider key={pair.id} {...pair} />)}
          </div>
          <p className="gallery-note">Individual results vary. These images do not predict your outcome.</p>
        </div>
      </section>

      <section className="editorial-section" aria-label="Patient Testimonials Teaser">
        <div className="editorial-container patient-story">
          <div><p className="editorial-eyebrow">A patient's perspective</p><h2 className="editorial-heading">In their own words.</h2></div>
          <div>{testimonials.slice(0, 1).map(t => <figure key={t.id}>
            <blockquote>{t.text}</blockquote>
            <figcaption><span>{t.name}</span><span>{t.procedure}</span></figcaption>
          </figure>)}
            <Link to="/testimonials" className="editorial-text-link">Read the patient story <ArrowIcon /></Link>
            <a href="#share-your-experience" className="editorial-text-link block mt-4">Share your experience <ArrowIcon /></a>
          </div>
        </div>
      </section>

      <ReviewForm />

      <section className="conversation-section" aria-labelledby="conversation-heading">
        <div className="editorial-container conversation-layout">
          <div><p className="editorial-eyebrow">Your next step</p><h2 id="conversation-heading" className="editorial-heading">Let's talk about<br />your questions.</h2><p>Arrange an online consultation with Dr. Vijay Khatri.</p></div>
          <div className="conversation-actions"><Link to="/booking" className="editorial-button editorial-button-light">Book your consultation now <ArrowIcon /></Link><a href={`tel:${business.telephone}`} className="editorial-call"><PhoneIcon />Call the practice</a></div>
        </div>
      </section>
      <section className="instagram-line" aria-label="Instagram">
        <div className="editorial-container"><p>Stay connected with Dr. Khatri</p><a href={business.instagram} target="_blank" rel="noopener noreferrer" id="home-instagram-follow-cta" className="editorial-text-link">@vijay.k.khatri <ArrowIcon /></a></div>
      </section>
    </div>
  );
}
