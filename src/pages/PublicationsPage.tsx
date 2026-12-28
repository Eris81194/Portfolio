import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { type PublicationItem, type PublicationType } from '../data/portfolio';

interface PublicationsPageProps {
  onSelectPublication: (publication: PublicationItem) => void;
}

const PUB_FILTERS: Array<'All' | PublicationType> = [
  'All',
  'Conference',
  'Workshop',
  'Poster & Demo',
];

export function PublicationsPage({ onSelectPublication }: PublicationsPageProps) {
  const { publications } = usePortfolio();
  const [pubFilter, setPubFilter] = useState<'All' | PublicationType>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visiblePublications =
    pubFilter === 'All'
      ? publications
      : publications.filter((pub) => pub.type === pubFilter);

  const handleCopyBibtex = async (pub: PublicationItem) => {
    try {
      await navigator.clipboard.writeText(pub.bibtex);
      setCopiedId(pub.id);
      setTimeout(() => setCopiedId((prev) => (prev === pub.id ? null : prev)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="w-full py-14 md:py-20">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-hairline">
          <div className="space-y-3">
            <p className="text-[13px] font-medium text-ink-subtle">School Lab &amp; Academic Archive</p>
            <h1
              className="font-display font-semibold tracking-[-0.03em] text-ink leading-[1.06]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Publications
            </h1>
            <p className="text-[16px] leading-[1.65] text-ink-muted max-w-[58ch]">
              Conference demos, workshop papers, and working drafts co-authored with our university
              interactive media and HCI lab. Click any title for the abstract and BibTeX entry.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter publications by type"
            className="inline-flex items-center gap-1 p-1 bg-surface-muted border border-hairline rounded-lg self-start md:self-auto"
          >
            {PUB_FILTERS.map((filter) => {
              const isActive = pubFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setPubFilter(filter)}
                  className={`px-3 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt ${
                    isActive
                      ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-hairline border-b border-hairline">
          {visiblePublications.map((pub) => {
            const isCopied = copiedId === pub.id;
            return (
              <article
                key={pub.id}
                className="py-9 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
              >
                <div className="lg:col-span-3 space-y-1 text-[13px] text-ink-subtle tabular-nums">
                  <p className="font-medium text-ink">
                    {pub.year} · {pub.venueShort}
                  </p>
                  <p>{pub.type}</p>
                  {pub.award && (
                    <p className="text-cobalt font-medium pt-0.5">{pub.award}</p>
                  )}
                </div>

                <div className="lg:col-span-7 space-y-2">
                  <h2 className="font-display text-xl md:text-2xl font-semibold tracking-tight text-ink leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectPublication(pub)}
                      className="text-left hover:text-cobalt transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt rounded-sm"
                    >
                      {pub.title}
                    </button>
                  </h2>
                  <p className="text-[14px] text-ink-muted">{pub.authors}</p>
                  <p className="text-[13px] text-ink-subtle leading-relaxed">{pub.venue}</p>
                  <p className="text-[14px] leading-[1.65] text-ink/85 pt-2 max-w-[64ch]">
                    {pub.keyTakeaway}
                  </p>
                </div>

                <div className="lg:col-span-2 flex lg:flex-col items-start lg:items-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectPublication(pub)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink hover:text-cobalt transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Read Abstract</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyBibtex(pub)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-subtle hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-cobalt" aria-hidden="true" />
                        <span className="text-cobalt">BibTeX Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy BibTeX</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
