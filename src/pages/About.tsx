import { Link } from 'react-router-dom';
import SEO, { SITE_URL } from '../components/layout/SEO';
import Timeline from '../components/ui/Timeline';
import { credentials } from '../data/stats';
import { business } from '../data/business';
import { doctorIdentity } from '../data/identity';
import { publications } from '../data/publications';

export default function About() {
  return (
    <div className="pt-20">
      <SEO
        title="Dr. Vijay Kumar Khatri | About the Karachi Surgeon"
        description="Meet Dr. Vijay Kumar Khatri, known as Dr. Vijay Khatri. Online rhinoplasty consultations in Karachi; surgery only at MidCiti Hospital."
        path="/about"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          '@id': `${SITE_URL}/about#profile`,
          url: `${SITE_URL}/about`,
          name: `About ${business.legalName}`,
          mainEntity: doctorIdentity,
          primaryImageOfPage: {
            '@type': 'ImageObject',
            contentUrl: `${SITE_URL}${business.portrait}`,
            caption: business.legalName,
            width: 800,
            height: 1157,
          },
        }}
      />
      <section className="py-16 md:py-24 bg-charcoal">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-12">
          <span className="section-label">Meet the surgeon · Karachi</span>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-white mt-4 text-balance">
            {business.legalName}
          </h1>
          <p className="font-sans text-white/80 mt-5 text-base md:text-lg">Known as Dr. Vijay Khatri</p>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-paper" aria-labelledby="doctor-introduction">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-12 grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <figure className="max-w-md w-full mx-auto lg:mx-0">
            <div className="rounded-2xl overflow-hidden bg-white border border-charcoal/10 shadow-card">
              <img src={business.portrait} alt={business.legalName} width={800} height={1157}
                className="w-full h-auto" fetchPriority="high" decoding="async" />
            </div>
            <figcaption className="font-sans text-sm text-muted mt-4">{business.legalName} · Karachi, Pakistan</figcaption>
          </figure>
          <div id="doctor" className="flex flex-col gap-6">
            <div>
              <span className="section-label">About Dr. Vijay Khatri</span>
              <h2 id="doctor-introduction" className="section-title mt-3">Who is Dr. Vijay Khatri?</h2>
            </div>
            <p className="font-sans text-muted text-lg leading-relaxed">
              Dr. Vijay Kumar Khatri, known professionally as Dr. Vijay Khatri, is based in Karachi, Pakistan,
              and offers online rhinoplasty consultations. He operates only at MidCiti Hospital, Karachi.
            </p>
            <dl className="divide-y divide-charcoal/10 border-y border-charcoal/10 font-sans">
              {[
                ['Credentials', business.credentials.join(' · ')],
                ['In practice since', String(business.practicingSince)],
                ['Consultations', 'Online consultations only'],
                ['Operating hospital', `${business.hospital.role} · ${business.hospital.name}, Karachi`],
              ].map(([label, value]) => (
                <div key={label} className="py-4 grid sm:grid-cols-[9rem_1fr] gap-1 sm:gap-4">
                  <dt className="text-muted text-sm">{label}</dt>
                  <dd className="text-charcoal text-sm leading-relaxed font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="font-sans text-muted leading-relaxed">
              Dr. Khatri does not hold clinic consultations. Please contact the practice to arrange an
              online consultation before making plans to visit the hospital.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/booking" className="btn-primary">Book your consultation now</Link>
              <Link to="/contact" className="btn-secondary">Contact the Practice</Link>
            </div>
            <a href={business.instagram} target="_blank" rel="noopener noreferrer"
              className="font-sans text-sm text-charcoal underline underline-offset-4 self-start">
              Dr. Vijay Khatri on Instagram · @vijay.k.khatri
            </a>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white" aria-labelledby="professional-background">
        <div className="max-w-6xl mx-auto px-5 md:px-8 lg:px-12">
          <div className="text-center mb-12">
            <span className="section-label">Professional background</span>
            <h2 id="professional-background" className="section-title mt-3">Credentials &amp; practice</h2>
          </div>
          <Timeline items={credentials} />
        </div>
      </section>

      <section id="selected-publications" className="py-16 md:py-20 bg-paper" aria-labelledby="publications-heading">
        <div className="max-w-4xl mx-auto px-5 md:px-8 lg:px-12">
          <h2 id="publications-heading" className="section-title">Selected publications</h2>
          <p className="font-sans text-muted leading-relaxed mt-4 max-w-2xl">
            Research co-authored by Dr. Vijay Kumar Khatri. See the journals for full author lists
            and publication details.
          </p>
          <ol className="mt-8 divide-y divide-charcoal/10 border-y border-charcoal/10">
            {publications.map((publication) => (
              <li key={publication.url} className="py-6">
                <p className="font-sans text-sm text-muted mb-2">
                  {publication.journal} · {publication.year}
                </p>
                <h3 className="font-sans text-base md:text-lg font-medium text-charcoal leading-relaxed break-words">
                  <a href={publication.url} target="_blank" rel="noopener noreferrer"
                    className="underline underline-offset-4 decoration-charcoal/30 hover:decoration-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal">
                    {publication.title}
                  </a>
                </h3>
                {publication.doi && (
                  <p className="font-sans text-xs text-muted mt-3 break-all">DOI: {publication.doi}</p>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-paper">
        <div className="max-w-3xl mx-auto px-5 text-center">
          <h2 className="section-title mb-5">Explore your questions before a consultation</h2>
          <p className="section-subtitle mb-8">
            Read about rhinoplasty, browse common questions, or use the{' '}
            <Link to="/blog/how-to-choose-a-rhinoplasty-surgeon-in-karachi" className="text-charcoal underline underline-offset-4">
              checklist for choosing a rhinoplasty surgeon
            </Link>
            {' '}to prepare for a consultation.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/rhinoplasty" className="btn-primary">Rhinoplasty in Karachi</Link>
            <Link to="/faq" className="btn-secondary">Frequently Asked Questions</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
