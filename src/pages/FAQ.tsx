import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SEO from '../components/layout/SEO';
import { faqs } from '../data/faqs';

function FAQItem({ faq, initiallyOpen }: { faq: (typeof faqs)[number]; initiallyOpen: boolean }) {
  return (
    <details
      id={faq.id}
      {...{ name: 'rhinoplasty-faq' }}
      open={initiallyOpen}
      className="group bg-white rounded-2xl shadow-card overflow-hidden"
    >
      <summary className="w-full flex items-center justify-between gap-4 text-left px-6 md:px-8 py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-charcoal rounded-2xl">
        <span className="font-serif text-lg md:text-xl text-charcoal font-medium">
          {faq.question}
        </span>
        <span aria-hidden="true" className="shrink-0 w-8 h-8 rounded-full bg-clay/10 flex items-center justify-center text-clay transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v5.5h5.5a.75.75 0 010 1.5h-5.5v5.5a.75.75 0 01-1.5 0v-5.5h-5.5a.75.75 0 010-1.5h5.5v-5.5A.75.75 0 0110 3z" clipRule="evenodd" />
          </svg>
        </span>
      </summary>
      <p className="font-sans text-charcoal/75 text-sm md:text-base leading-relaxed px-6 md:px-8 pb-7">
        {faq.answer}
      </p>
    </details>
  );
}

export default function FAQ() {
  return (
    <div className="pt-20">
      <SEO
        title="Rhinoplasty FAQs Karachi | Dr. Vijay Khatri"
        description="Honest answers to the questions rhinoplasty patients actually ask — pain, recovery, cost, candidacy, and more, from Dr. Vijay Khatri's Karachi practice."
        path="/faq"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }}
      />
      {/* ── PAGE HERO ── */}
      <section className="py-20 bg-charcoal relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #B06A76 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-8 lg:px-12 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-label">
            Common Questions
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="font-serif text-4xl md:text-5xl lg:text-6xl text-white mt-3 mb-4"
          >
            Frequently Asked Questions
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="font-sans text-white/50 text-sm max-w-md mx-auto leading-relaxed"
          >
            Honest answers to the questions patients actually ask — not the sanitized version.
          </motion.p>
        </div>
      </section>

      {/* ── ACCORDION ── */}
      <section className="py-16 md:py-20 bg-paper">
        <div className="max-w-3xl mx-auto px-5 md:px-8">
          <div className="flex flex-col gap-4">
            {faqs.map((faq, i) => (
              <FAQItem key={faq.id} faq={faq} initiallyOpen={i === 0} />
            ))}
          </div>
          <nav aria-label="Related rhinoplasty information" className="mt-10 pt-8 border-t border-charcoal/10">
            <h2 className="font-serif text-2xl text-charcoal mb-4">Continue reading</h2>
            <ul className="grid gap-4 font-sans text-sm md:text-base">
              {[
                ['/rhinoplasty', 'Rhinoplasty in Karachi'],
                ['/blog/rhinoplasty-cost-in-karachi-what-drives-the-price', 'Rhinoplasty costs: what affects the price'],
                ['/blog/how-to-choose-a-rhinoplasty-surgeon-in-karachi', 'Choosing a rhinoplasty surgeon in Karachi'],
              ].map(([path, label]) => (
                <li key={path}>
                  <Link to={path} className="inline-block py-2 text-charcoal underline underline-offset-4 decoration-charcoal/40 hover:decoration-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-5 text-center">
          <h2 className="section-title mb-5">Didn't Find Your Question?</h2>
          <p className="section-subtitle mb-8">
            Ask it directly — a real conversation beats a FAQ page every time.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/contact" className="btn-primary text-base px-8 py-4">Ask Us Directly</Link>
            <Link to="/blog" className="btn-secondary text-base px-8 py-4">Read the Journal</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
