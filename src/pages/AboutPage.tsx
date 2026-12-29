import { ArrowUpRight, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialImage } from '../components/EditorialImage';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveAssetUrl } from '../lib/assetUrl';

function isSafeExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}

export function AboutPage() {
  const { profile, capabilities, experience, certificates, isAdmin } = usePortfolio();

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
                {profile.aboutTitle}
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
                src={profile.aboutImage || profile.heroImage}
                alt={profile.aboutImageAlt || profile.heroImageAlt}
                fallbackTitle={profile.name}
                fallbackMeta={profile.roleLine}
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
                {profile.capabilitiesTitle}
              </h2>
              {profile.capabilitiesSubtitle && (
                <p className="text-[15px] leading-[1.6] text-ink-muted max-w-[34ch]">
                  {profile.capabilitiesSubtitle}
                </p>
              )}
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
                {profile.experienceTitle}
              </h2>
              {profile.experienceSubtitle && (
                <p className="text-[15px] leading-[1.6] text-ink-muted max-w-[34ch]">
                  {profile.experienceSubtitle}
                </p>
              )}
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

      {/* Certificates */}
      <section
        id="certificates"
        className="w-full py-16 md:py-24 bg-surface border-t border-hairline"
      >
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.025em] text-ink">
                {profile.certificatesTitle}
              </h2>
              {profile.certificatesSubtitle && (
                <p className="text-[15px] leading-[1.6] text-ink-muted max-w-[34ch]">
                  {profile.certificatesSubtitle}
                </p>
              )}
            </div>

            <div className="lg:col-span-8 divide-y divide-hairline border-t border-b border-hairline">
              {certificates.map((cert) => {
                const hasSafeUrl = isSafeExternalUrl(cert.credentialUrl);
                return (
                  <div
                    key={cert.id}
                    className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start"
                  >
                    <p className="sm:col-span-3 text-[13px] font-medium text-ink-subtle tabular-nums pt-0.5">
                      {cert.year}
                    </p>
                    <div className="sm:col-span-9 flex flex-col sm:flex-row gap-4 items-start">
                      {cert.imageSrc && (
                        <div className="w-24 aspect-[16/10] shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface-muted">
                          <img
                            src={resolveAssetUrl(cert.imageSrc)}
                            alt={cert.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                          <h3 className="font-display text-[17px] font-semibold text-ink tracking-tight">
                            {cert.title}
                          </h3>
                          <span className="text-[13px] text-ink-subtle">{cert.issuer}</span>
                        </div>
                        {cert.credentialId && (
                          <p className="text-[12px] text-ink-subtle tabular-nums">
                            Credential ID: {cert.credentialId}
                          </p>
                        )}
                        {cert.note && (
                          <p className="text-[14px] leading-[1.6] text-ink-muted max-w-[60ch]">
                            {cert.note}
                          </p>
                        )}
                        {hasSafeUrl && (
                          <div className="pt-1">
                            <a
                              href={cert.credentialUrl.trim()}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group inline-flex items-center gap-1 text-[13px] font-medium text-cobalt hover:text-cobalt-hover transition-colors"
                            >
                              <span>Verify Credential</span>
                              <ArrowUpRight
                                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                aria-hidden="true"
                              />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {certificates.length === 0 && (
                <div className="py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[14px] text-ink-subtle">
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>No certificates listed yet.</span>
                  </div>
                  {isAdmin && (
                    <Link
                      to="/dashboard?tab=about&section=certificates"
                      className="text-[13px] font-medium text-cobalt hover:text-cobalt-hover transition-colors"
                    >
                      Add certificates in Dashboard
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
