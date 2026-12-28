import { EditorialImage } from '../components/EditorialImage';
import { usePortfolio } from '../context/PortfolioContext';

export function AboutPage() {
  const { profile, capabilities, experience } = usePortfolio();

  return (
    <div className="w-full">
      {/* Intro split */}
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 pt-14 pb-16 md:pt-20 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-[13px] font-medium text-ink-subtle">{profile.roleLine}</p>
              <h1
                className="font-display font-semibold tracking-[-0.03em] text-ink leading-[1.06]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                About &amp; Lab Focus
              </h1>
              <p className="font-serif text-[22px] md:text-[25px] leading-[1.42] text-ink max-w-[38ch]">
                {profile.bioLead}
              </p>
              <p className="text-[16px] leading-[1.72] text-ink-muted max-w-[58ch]">
                {profile.bioBody}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-hairline">
              {profile.proofMetrics.map((metric) => (
                <div key={metric.label} className="space-y-1">
                  <p className="font-display text-2xl font-semibold text-ink tabular-nums">
                    {metric.value}
                  </p>
                  <p className="text-[12px] text-ink-subtle leading-snug">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[420px] w-full overflow-hidden rounded-2xl border border-hairline bg-surface-muted">
              <EditorialImage
                src={profile.heroImage}
                alt={profile.heroImageAlt}
                fallbackTitle={profile.name}
                fallbackMeta="Interactive Media Lab"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="w-full py-16 md:py-24 bg-surface border-y border-hairline">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.025em] text-ink">
                Capabilities
              </h2>
              <p className="text-[15px] leading-[1.6] text-ink-muted max-w-[34ch]">
                Tools and workflows across real-time 3D engineering, technical art, and empirical
                HCI prototyping.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-hairline border-t border-b border-hairline">
              {capabilities.map((cap) => (
                <div
                  key={cap.id}
                  className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
                >
                  <span className="md:col-span-1 text-[13px] font-medium text-ink-subtle tabular-nums">
                    {cap.index}.
                  </span>
                  <div className="md:col-span-11 space-y-2">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
                      {cap.title}
                    </h3>
                    <p className="text-[15px] leading-[1.65] text-ink-muted max-w-[58ch]">
                      {cap.description}
                    </p>
                    <p className="text-[13px] text-ink-subtle pt-1">{cap.tools}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section className="w-full py-16 md:py-24">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.025em] text-ink">
                Experience
              </h2>
              <p className="text-[15px] leading-[1.6] text-ink-muted max-w-[34ch]">
                University lab research, technical art internships, and teaching assistant roles.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-hairline border-t border-b border-hairline">
              {experience.map((item) => (
                <div
                  key={item.id}
                  className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <p className="sm:col-span-3 text-[13px] font-medium text-ink-subtle tabular-nums">
                    {item.period}
                  </p>
                  <div className="sm:col-span-9 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="font-display text-[17px] font-semibold text-ink tracking-tight">
                        {item.role}
                      </h3>
                      <span className="text-[13px] text-ink-subtle">
                        {item.organization} · {item.location}
                      </span>
                    </div>
                    <p className="text-[14px] leading-[1.6] text-ink-muted max-w-[60ch]">
                      {item.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
