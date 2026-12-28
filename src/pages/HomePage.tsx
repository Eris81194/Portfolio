import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialImage } from '../components/EditorialImage';
import { usePortfolio } from '../context/PortfolioContext';

const MARQUEE_PHRASES = [
  'Unity HDRP & URP',
  'HLSL Shaders',
  'Interactive 3D Models',
  'Spatial VR Prototypes',
  'HCI Lab Publications',
  'Physical Computing',
];

export function HomePage() {
  const { profile, projects, publications } = usePortfolio();
  const featuredProjects = projects.slice(0, 2);
  const featuredPubs = publications.slice(0, 2);

  return (
    <div>
      {/* Split-screen hero */}
      <section className="w-full">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10 pt-10 pb-12 md:pt-14 md:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between py-2 lg:py-4">
              <div className="space-y-6">
                <p className="text-[13px] font-medium text-ink-subtle tracking-tight">
                  {profile.roleLine}
                </p>

                <h1
                  className="font-display font-semibold tracking-[-0.03em] text-ink leading-[1.06] max-w-[15ch]"
                  style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.9rem)' }}
                >
                  {profile.headline}
                </h1>

                <p className="text-[16px] md:text-[17px] leading-[1.65] text-ink-muted max-w-[54ch]">
                  {profile.lead}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-10 lg:pt-14">
                <Link
                  to="/work"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-cobalt rounded-lg transition-colors duration-150 hover:bg-cobalt-hover whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  <span>Explore Work &amp; 3D Rig</span>
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/publications"
                  className="py-2 text-sm font-medium text-ink border-b border-hairline-strong transition-colors duration-150 hover:border-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-xs"
                >
                  Browse Lab Papers
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[460px] lg:max-h-[580px] w-full overflow-hidden rounded-2xl bg-surface-muted border border-hairline">
                <EditorialImage
                  src={profile.heroImage}
                  alt={profile.heroImageAlt}
                  fallbackTitle={profile.name}
                  fallbackMeta="Digital Media Lab"
                  priority
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* 4-column tabular proof strip */}
          <div className="mt-12 md:mt-16 pt-8 border-t border-hairline grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6">
            {profile.proofMetrics.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <p className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-ink tabular-nums">
                  {metric.value}
                </p>
                <p className="text-[13px] text-ink-subtle leading-snug">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quiet marquee divider */}
        <div
          className="marquee-container w-full border-y border-hairline bg-surface py-3.5 overflow-hidden"
          aria-hidden="true"
        >
          <div className="marquee-track flex items-center gap-10">
            {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map(
              (phrase, idx) => (
                <span
                  key={`${phrase}-${idx}`}
                  className="flex items-center gap-10 text-[13px] font-medium text-ink-subtle whitespace-nowrap"
                >
                  <span>{phrase}</span>
                  <span className="text-hairline-strong">·</span>
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* Featured Work preview linking to /work and /work/:id */}
      <section className="w-full py-20 md:py-24">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-hairline">
            <div className="space-y-2">
              <h2 className="font-display text-3xl md:text-[34px] font-semibold tracking-[-0.025em] text-ink leading-[1.12]">
                Selected Highlights
              </h2>
              <p className="text-[15px] text-ink-muted">
                Recent Unity environments, shader studies, and an interactive 3D hardware rig on the Work page.
              </p>
            </div>
            <Link
              to="/work"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-cobalt hover:text-cobalt-hover transition-colors whitespace-nowrap shrink-0"
            >
              <span>All Projects &amp; 3D Model</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-7">
            {featuredProjects.map((project, idx) => (
              <Link
                key={project.id}
                to={`/work/${project.id}`}
                className={`group flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-4 focus-visible:ring-offset-canvas rounded-2xl ${
                  idx === 0 ? 'lg:col-span-7' : 'lg:col-span-5'
                }`}
              >
                <div className="aspect-[4/3] lg:aspect-auto lg:h-[360px] w-full overflow-hidden rounded-2xl border border-hairline bg-surface-muted">
                  <EditorialImage
                    src={project.imageSrc}
                    alt={project.imageAlt || project.title}
                    fallbackTitle={project.title}
                    fallbackMeta={`${project.category} · ${project.year}`}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="pt-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-[12px] text-ink-subtle tabular-nums">
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.context}</span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-ink group-hover:text-cobalt transition-colors">
                      {project.title}
                    </h3>
                    <ArrowUpRight
                      className="w-4 h-4 mt-1 text-ink-subtle shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cobalt"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-[14px] leading-[1.6] text-ink-muted line-clamp-2 max-w-[58ch]">
                    {project.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Publications preview linking to /publications */}
      <section className="w-full py-20 md:py-24 bg-surface border-t border-hairline">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-hairline">
            <div className="space-y-2">
              <h2 className="font-display text-3xl md:text-[34px] font-semibold tracking-[-0.025em] text-ink leading-[1.12]">
                Recent Lab Papers
              </h2>
              <p className="text-[15px] text-ink-muted">
                Extended abstracts, workshop papers, and spatial computing demos.
              </p>
            </div>
            <Link
              to="/publications"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-cobalt hover:text-cobalt-hover transition-colors whitespace-nowrap shrink-0"
            >
              <span>View All {publications.length} Publications</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-hairline border-b border-hairline">
            {featuredPubs.map((pub) => (
              <Link
                key={pub.id}
                to="/publications"
                className="group py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-inset"
              >
                <div className="md:col-span-3 text-[13px] text-ink-subtle tabular-nums">
                  {pub.year} · {pub.venueShort}
                </div>
                <div className="md:col-span-8 space-y-1">
                  <h3 className="font-display text-xl font-semibold tracking-tight text-ink group-hover:text-cobalt transition-colors">
                    {pub.title}
                  </h3>
                  <p className="text-[14px] text-ink-muted">{pub.authors}</p>
                </div>
                <div className="md:col-span-1 flex md:justify-end">
                  <ArrowUpRight
                    className="w-4 h-4 text-ink-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cobalt"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
