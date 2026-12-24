import { Link, useParams } from 'react-router-dom';
import NotFound from './NotFound';
import SEO, { SITE_URL } from '../components/layout/SEO';
import { getBlogPostBySlug, getRelatedBlogPosts } from '../data/blog';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPostBySlug(slug) : undefined;

  if (!post) return <NotFound />;

  const related = getRelatedBlogPosts(post);
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Journal', path: '/blog' },
    { name: post.title, path: `/blog/${post.slug}` },
  ];

  return (
    <div className="pt-20">
      <SEO
        title={`${post.title} | Dr. Vijay Khatri`}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        image={post.cover}
        type="article"
        jsonLd={[{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          image: `${SITE_URL}${post.cover}`,
          datePublished: post.date,
          ...(post.updated ? { dateModified: post.updated } : {}),
          // Match the visible practice byline; surgeon authorship/review is not implied.
          author: { '@type': 'Organization', name: "Dr. Vijay Khatri's Practice", url: SITE_URL },
          publisher: { '@type': 'Organization', name: 'Dr. Vijay Khatri — Rhinoplasty Surgeon, Karachi' },
          mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
        }, {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          '@id': `${SITE_URL}/blog/${post.slug}#breadcrumb`,
          itemListElement: breadcrumbs.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: `${SITE_URL}${item.path}`,
          })),
        }]}
      />
      {/* ── HERO ── */}
      <section className={`relative py-20 md:py-28 bg-gradient-to-br ${post.coverGradient} overflow-hidden`}>
        <img src={post.cover} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-charcoal/50" />
        <div className="relative z-10 max-w-3xl mx-auto px-5 md:px-8 text-center">
          <div
            className="flex items-center justify-center gap-3 mb-5"
          >
            <span className="font-sans text-[11px] tracking-[0.2em] uppercase text-white/90 font-semibold">
              {post.category}
            </span>
            <span className="w-1 h-1 rounded-full bg-white/40" />
            <span className="font-sans text-xs text-white/70">{post.readTime}</span>
          </div>
          <h1
            className="font-serif text-3xl md:text-4xl lg:text-5xl text-white display-type mb-4 text-balance"
          >
            {post.title}
          </h1>
          <p
            className="font-sans text-white/60 text-xs tracking-wide"
          >
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.updated && <> · Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></>}
            {' '}· Dr. Vijay Khatri's Practice
          </p>
        </div>
      </section>

      {/* ── BREADCRUMB ── */}
      <div className="bg-paper border-b border-charcoal/5">
        <nav aria-label="Breadcrumb" className="max-w-3xl mx-auto px-5 md:px-8 py-3">
          <ol className="flex items-center gap-2 font-sans text-xs text-muted">
            {breadcrumbs.map((item, index) => (
              <li key={item.path} className={`flex items-center gap-2 ${index === breadcrumbs.length - 1 ? 'min-w-0 flex-1' : 'shrink-0'}`}>
                {index > 0 && (
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3 h-3 shrink-0">
                    <path d="m6 4 4 4-4 4" />
                  </svg>
                )}
                {index === breadcrumbs.length - 1 ? (
                  <span aria-current="page" title={item.name} className="min-w-0 truncate">{item.name}</span>
                ) : (
                  <Link to={item.path} className="inline-flex py-1 underline underline-offset-4 decoration-charcoal/25 hover:decoration-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal">
                    {item.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* ── CONTENT ── */}
      <article className="py-16 md:py-20 bg-paper">
        <div className="max-w-3xl mx-auto px-5 md:px-8">
          {post.content.map((section, i) => (
            <div
              key={i}
              className="mb-9"
            >
              {section.heading && (
                <h2 className="font-serif text-xl md:text-2xl text-charcoal font-semibold mb-4">
                  {section.heading}
                </h2>
              )}
              {section.paragraphs.map((p, j) => (
                <p key={j} className="font-sans text-charcoal/80 text-base leading-relaxed mb-4 last:mb-0">
                  {p}
                </p>
              ))}
              {section.links && (
                <ul className="mt-4 space-y-2 font-sans text-sm">
                  {section.links.map(({ label, path }) => (
                    <li key={path}>
                      <Link to={path} reloadDocument={path.includes('#')} className="text-charcoal underline underline-offset-4">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {post.sources && (
            <aside aria-label="Further reading" className="border-t border-charcoal/10 pt-6 mt-10">
              <h2 className="font-serif text-xl text-charcoal mb-3">Further reading</h2>
              <ul className="font-sans text-sm space-y-2">
                {post.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-charcoal underline underline-offset-4">{source.label}</a></li>)}
              </ul>
            </aside>
          )}
          <div className="clay-divider my-10" />

          <nav aria-label="Consultation resources" className="mb-8 flex flex-wrap gap-x-6 gap-y-3 font-sans text-sm text-clay">
            <Link to="/rhinoplasty" className="underline underline-offset-4">Rhinoplasty in Karachi</Link>
            <Link to="/about" className="underline underline-offset-4">About Dr. Vijay Khatri</Link>
            <Link to="/faq" className="underline underline-offset-4">Frequently asked questions</Link>
          </nav>

          <div className="bg-white rounded-2xl shadow-card p-7 md:p-8 flex flex-col md:flex-row items-center gap-6 justify-between">
            <div>
              <p className="font-serif text-xl text-charcoal font-semibold mb-1.5">
                Have questions for Dr. Vijay Khatri?
              </p>
              <p className="font-sans text-muted text-sm leading-relaxed">
                Online consultations with Dr. Vijay Khatri. Surgery takes place only at MidCiti Hospital, Karachi.
              </p>
            </div>
            <Link to="/booking" className="btn-primary shrink-0 whitespace-nowrap">Book your consultation now</Link>
          </div>
        </div>
      </article>

      {/* ── RELATED POSTS ── */}
      <section className="py-16 md:py-20 bg-white border-t border-charcoal/5">
        <div className="max-w-6xl mx-auto px-5 md:px-8 lg:px-12">
          <p className="section-label mb-3 text-center">Keep Reading</p>
          <h2 className="section-title text-center mb-10">More from The Journal</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="group flex flex-col rounded-2xl overflow-hidden bg-paper shadow-card hover:shadow-card-hover transition-shadow duration-300"
              >
                <div className={`relative aspect-[16/9] bg-gradient-to-br ${p.coverGradient} overflow-hidden`}>
                  <img
                    src={p.cover}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <span className="font-sans text-[10px] tracking-[0.15em] uppercase text-clay font-semibold">
                    {p.category}
                  </span>
                  <h3 className="font-serif text-base text-charcoal leading-snug mt-2 group-hover:text-clay transition-colors duration-300">
                    {p.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
