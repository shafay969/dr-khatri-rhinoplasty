import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SEO from '../components/layout/SEO';
import StepProcess from '../components/ui/StepProcess';
import { doctorIdentity, SITE_URL } from '../data/identity';

const servicePath = '/rhinoplasty';
const bookingPath = '/booking';
const consultationName = 'Online rhinoplasty consultation';
const consultationDescription = `${doctorIdentity.name} offers online consultations for rhinoplasty (nose reshaping) across Pakistan. Surgery takes place only at MidCiti Hospital, Karachi.`;
const consultationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE_URL}${servicePath}#online-consultation`,
  name: consultationName,
  description: consultationDescription,
  url: `${SITE_URL}${servicePath}`,
  provider: {
    '@type': 'Person',
    '@id': doctorIdentity['@id'],
    name: doctorIdentity.name,
    url: doctorIdentity.url,
  },
  areaServed: { '@type': 'Country', name: 'Pakistan' },
  availableChannel: {
    '@type': 'ServiceChannel',
    serviceUrl: `${SITE_URL}${bookingPath}`,
  },
};

const procedureSteps = [
  {
    number: '01',
    title: 'Consultation',
    description: 'Discuss your goals and questions in an online consultation with Dr. Vijay Khatri.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
        <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Procedure',
    description: 'Surgery takes place only at MidCiti Hospital, Karachi. Discuss the proposed procedure, instruments and anaesthesia with the surgeon.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
        <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Recovery',
    description: 'Discuss recovery instructions, dressings, discomfort and follow-up arrangements during your consultation. Ask for a plan specific to your procedure and circumstances.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
        <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
];

const consultationTopics = [
  'What you would like to change about the shape or appearance of your nose',
  'Any breathing difficulties and when you notice them',
  'Previous nose surgery or an injury to your nose',
  'Your medical history and current medicines',
  'What you hope to achieve and any concerns about the procedure',
  'How recovery and follow-up would fit around work, home or travel',
];

export default function Rhinoplasty() {
  return (
    <div className="pt-20">
      <SEO
        title="Rhinoplasty in Karachi | Dr. Vijay Khatri"
        description={consultationDescription}
        path={servicePath}
        jsonLd={consultationSchema}
      />
      {/* ── PAGE HERO ── */}
      <section className="py-20 md:py-28 bg-charcoal relative overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.08, 0.15, 0.08] }}
          transition={{ duration: 12, repeat: Infinity }}
          className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-clay/10 blur-3xl pointer-events-none"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-8 lg:px-12 text-center">
          <p className="section-label">{consultationName}</p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="font-serif text-4xl md:text-5xl lg:text-6xl text-white mt-3 mb-4"
          >
            Rhinoplasty in Karachi
          </motion.h1>
          <p className="font-sans text-white/70 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            {consultationDescription}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link to={bookingPath} className="btn-primary">Request an online consultation</Link>
            <Link to="/about" className="font-sans text-sm text-white underline underline-offset-4">
              About Dr. Vijay Khatri
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-paper" aria-labelledby="pakistan-consultation-heading">
        <div className="max-w-5xl mx-auto px-5 md:px-8 lg:px-12">
          <h2 id="pakistan-consultation-heading" className="section-title mb-5 scroll-mt-24">
            Considering rhinoplasty in Pakistan?
          </h2>
          <p className="font-sans text-muted leading-relaxed mb-8">
            Start with an online consultation with Dr. Vijay Kumar Khatri, known as Dr. Vijay Khatri.
            His surgery location is MidCiti Hospital in Karachi. If you live elsewhere in Pakistan,
            confirm any in-person appointments before arranging travel.
          </p>
          <dl className="grid gap-6 md:grid-cols-2 font-sans">
            <div>
              <dt className="font-semibold text-charcoal mb-2">How do I book from another city?</dt>
              <dd className="text-muted leading-relaxed">
                Choose your preferred date and Pakistan time on the{' '}
                <Link to={bookingPath} className="text-charcoal underline underline-offset-4">consultation booking page</Link>.
                Dr. Khatri will contact you to confirm the time. Before attending, confirm the meeting method and
                review the{' '}
                <Link to="/blog/rhinoplasty-cost-in-karachi-what-drives-the-price" className="text-charcoal underline underline-offset-4">
                  questions to ask about the consultation fee
                </Link>.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-charcoal mb-2">How should I compare surgeons?</dt>
              <dd className="text-muted leading-relaxed">
                Use our{' '}
                <Link to="/blog/how-to-choose-a-rhinoplasty-surgeon-in-karachi" className="text-charcoal underline underline-offset-4">surgeon-selection checklist</Link>{' '}
                to check registration, qualifications and consultation arrangements. You can also read{' '}
                <Link to="/about" className="text-charcoal underline underline-offset-4">Dr. Khatri’s professional background and publications</Link>.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ── APPROACH EXPLAINER ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            {/* Text */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="section-title mt-2 mb-6">Questions about rhinoplasty techniques</h2>
              <div className="flex flex-col gap-4 font-sans text-muted leading-relaxed">
                <p>
                  Ask Dr. Khatri which approach he would consider for your goals and why. Discuss
                  what changes are realistic, which risks apply to your case and how follow-up would
                  be arranged.
                </p>
                <p>
                  Use the{' '}
                  <Link to="/blog/questions-to-ask-before-rhinoplasty-consultation" className="font-medium text-charcoal underline underline-offset-4 hover:text-clay">
                    rhinoplasty consultation checklist
                  </Link>{' '}
                  to note your questions before the call.
                </p>
              </div>
            </motion.div>

            {/* Visual card grid */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { icon: '🔬', title: 'Open Rhinoplasty', note: 'When would you consider an open approach?' },
                { icon: '🪡', title: 'Closed Rhinoplasty', note: 'What would help you decide whether to consider a closed approach?' },
                { icon: '🧩', title: 'Cartilage Grafting', note: 'If you suggest a graft, why and where would it come from?' },
                { icon: '💨', title: 'Septoplasty', note: 'How would you assess my breathing concerns?' },
                { icon: '🔊', title: 'Piezo (Harmonic) Technique', note: 'Which instruments would you use and why?' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="card p-5 flex flex-col gap-3"
                >
                  <span className="text-2xl">{item.icon}</span>
                  <h3 className="font-serif text-base font-semibold text-charcoal">{item.title}</h3>
                  <p className="font-sans text-xs text-muted leading-relaxed">{item.note}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CANDIDACY ── */}
      <section className="py-24 bg-paper">
        <div className="max-w-5xl mx-auto px-5 md:px-8 lg:px-12">
          <div className="text-center mb-12">
            <h2 className="section-title">What to discuss at your consultation</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {consultationTopics.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="flex items-start gap-4 bg-white rounded-xl p-5 shadow-card"
              >
                <div className="w-6 h-6 rounded-full bg-clay/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg viewBox="0 0 20 20" fill="none" stroke="#B06A76" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                    <path d="M4 10l4 4 8-8" />
                  </svg>
                </div>
                <p className="font-sans text-sm text-charcoal leading-relaxed">{item}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROCESS STEPS ── */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-5 md:px-8 lg:px-12">
          <div className="text-center mb-14">
            <span className="section-label">The Journey</span>
            <h2 className="section-title mt-2">Your Process</h2>
          </div>
          <StepProcess steps={procedureSteps} />
        </div>
      </section>

      {/* ── REVISION RHINOPLASTY ── */}
      <section className="py-24 bg-charcoal relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #B06A76 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative z-10 max-w-5xl mx-auto px-5 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-label">Revision</span>
              <h2 className="font-serif text-3xl md:text-4xl text-white mt-2 mb-6">
                Revision Rhinoplasty
              </h2>
              <div className="flex flex-col gap-4 font-sans text-white/80 leading-relaxed text-sm">
                <p>
                  If you have had nasal surgery before, tell the practice when booking. Ask
                  what information Dr. Khatri would like to review and whether he will need
                  a further assessment before discussing your options.
                </p>
                <p>
                  If you’re unsure which records to have ready,{' '}
                  <Link to="/contact" className="text-white underline underline-offset-4">
                    contact the practice
                  </Link>{' '}
                  before your consultation.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col gap-5"
            >
              {[
                'When you had nasal surgery and how many procedures you’ve had',
                'Changes you’ve noticed in appearance or breathing since surgery',
                'What you would like to discuss about your options',
              ].map((point, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-clay flex-shrink-0" />
                  <p className="font-sans text-sm text-white/70">{point}</p>
                </div>
              ))}

              <div className="pt-4">
                <Link to="/booking" className="btn-primary">
                  Book Revision Consultation
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FAQ / CTA ── */}
      <section className="py-16 bg-white" aria-labelledby="patient-guides-heading">
        <div className="max-w-5xl mx-auto px-5 md:px-8 lg:px-12">
          <h2 id="patient-guides-heading" className="section-title mb-4">Plan Your Consultation</h2>
          <p className="font-sans text-muted mb-8">
            Comparing your options? Read{' '}
            <Link to="/blog/how-to-choose-a-rhinoplasty-surgeon-in-karachi" className="font-medium text-charcoal underline underline-offset-4 hover:text-clay">
              how to choose a rhinoplasty surgeon in Karachi
            </Link>{' '}
            before you book a consultation.
          </p>
          <nav aria-label="Rhinoplasty patient guides" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { slug: 'rhinoplasty-cost-in-karachi-what-drives-the-price', label: 'Rhinoplasty cost in Karachi' },
              { slug: 'questions-to-ask-before-rhinoplasty-consultation', label: 'Questions to ask at consultation' },
              { slug: 'revision-rhinoplasty-karachi-fixing-a-previous-surgery', label: 'Revision rhinoplasty guide' },
              { slug: 'rhinoplasty-aftercare-sleep-diet-daily-life', label: 'Rhinoplasty aftercare guide' },
            ].map((guide) => (
              <Link key={guide.slug} to={`/blog/${guide.slug}`} className="card p-5 font-sans text-sm text-charcoal underline underline-offset-4 hover:text-clay">
                {guide.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="py-20 bg-paper">
        <div className="max-w-3xl mx-auto px-5 text-center">
          <h2 className="section-title mb-5">Have Questions?</h2>
          <p className="section-subtitle mb-8">
            If you’re travelling to Karachi, ask the practice which appointments would need
            to be in person before making travel plans.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/booking" className="btn-primary">Book a Consultation</Link>
            <Link to="/gallery" className="btn-secondary">View Results</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
