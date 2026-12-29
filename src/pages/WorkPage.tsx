import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ComputeSpecimen } from '../components/ComputeSpecimen';
import { EditorialImage } from '../components/EditorialImage';
import { OpticalRigViewer } from '../components/OpticalRigViewer';
import { usePortfolio } from '../context/PortfolioContext';
import { type ProjectCategory } from '../data/portfolio';

const FILTERS: Array<'All' | ProjectCategory> = ['All', 'Unity', 'Shaders', 'VR & Lab'];

export function WorkPage() {
  const { projects } = usePortfolio();
  const [activeFilter, setActiveFilter] = useState<'All' | ProjectCategory>('All');

  const visibleProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  return (
    <div className="w-full">
      {/* Page Header */}
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 pt-14 pb-10 md:pt-20 md:pb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-[13px] font-medium text-ink-subtle">Selected Archive · 2024–2026</p>
            <h1
              className="font-display font-semibold tracking-[-0.03em] text-ink leading-[1.06]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Work &amp; 3D Studies
            </h1>
            <p className="text-[16px] leading-[1.65] text-ink-muted max-w-[58ch]">
              Real-time Unity environments, HLSL shader studies, spatial VR prototypes, and an
              interactive 3D hardware rig you can orbit, inspect, and explode below.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 3D Model Showcase */}
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 pb-16 md:pb-24">
        <OpticalRigViewer
          title="Lumina Optical Proximity Rig"
          subtitle="Composite procedural 3D model · Drag to orbit · Press H to toggle controls"
          heightClass="h-[460px] md:h-[560px]"
        />

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-hairline text-[13px]">
          <p className="text-ink-muted max-w-[66ch]">
            Multi-part assembly featuring a beveled aluminum plinth, procedural PCB traces, titanium
            emitter bezel, eight photodiode pods, refractive crystal prism, and laser-cut acrylic
            cover plate built in real time with Three.js.
          </p>
          <Link
            to="/work/project-lumina"
            className="inline-flex items-center gap-1.5 font-medium text-cobalt hover:text-cobalt-hover transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Project Lumina</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Filterable Digital Projects Bento Grid */}
      <section className="w-full py-16 md:py-24 bg-surface border-t border-hairline">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-hairline">
            <div className="space-y-2">
              <h2 className="font-display text-2xl md:text-[32px] font-semibold tracking-[-0.025em] text-ink leading-[1.12]">
                All Projects
              </h2>
              <p className="text-[14px] text-ink-muted">
                Select any project to open its dedicated technical breakdown page.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by discipline"
              className="inline-flex items-center gap-1 p-1 bg-canvas border border-hairline rounded-lg self-start md:self-auto"
            >
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt ${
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

          <div
            className={`mt-10 grid gap-x-7 gap-y-12 ${
              activeFilter === 'All'
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {visibleProjects.map((project, index) => {
              const isFlagship = activeFilter === 'All' && index === 0;
              const isRowOneCompanion = activeFilter === 'All' && index === 1;
              const isWideSpecimen = activeFilter === 'All' && project.visualType === 'specimen';

              if (isWideSpecimen) {
                return (
                  <article key={project.id} className="md:col-span-2 lg:col-span-3 pt-2">
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-hairline bg-canvas transition-colors duration-150 hover:border-hairline-strong">
                      <div className="lg:col-span-5 p-8 md:p-10 flex flex-col justify-between gap-8">
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-[12px] text-ink-subtle tabular-nums">
                            <span>{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.year}</span>
                            {project.context && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{project.context}</span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-ink">
                            <Link
                              to={`/work/${project.id}`}
                              className="hover:text-cobalt transition-colors"
                            >
                              {project.title}
                            </Link>
                          </h3>
                          <p className="text-[15px] leading-[1.65] text-ink-muted max-w-[44ch] line-clamp-3">
                            {project.summary || project.overview}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-4 pt-5 border-t border-hairline">
                          <div>
                            {project.outcomeMetric && (
                              <p className="font-display text-lg font-semibold text-ink tabular-nums">
                                {project.outcomeMetric}
                              </p>
                            )}
                            {project.outcomeContext && (
                              <p className="text-[12px] text-ink-subtle">{project.outcomeContext}</p>
                            )}
                          </div>
                          <Link
                            to={`/work/${project.id}`}
                            className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-cobalt transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Open Page</span>
                            <ArrowUpRight
                              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>

                      <div className="lg:col-span-7 min-h-[290px]">
                        <ComputeSpecimen interactive />
                      </div>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={project.id}
                  className={isFlagship ? 'md:col-span-2 lg:col-span-2' : 'col-span-1'}
                >
                  <Link
                    to={`/work/${project.id}`}
                    className="group w-full flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-4 focus-visible:ring-offset-surface rounded-2xl"
                  >
                    <div
                      className={`w-full overflow-hidden rounded-2xl border border-hairline bg-surface-muted ${
                        isFlagship || isRowOneCompanion
                          ? 'aspect-[4/3] lg:aspect-auto lg:h-[380px]'
                          : 'aspect-[4/3]'
                      }`}
                    >
                      {project.visualType === 'specimen' ? (
                        <ComputeSpecimen compact />
                      ) : (
                        <EditorialImage
                          src={project.imageSrc}
                          alt={project.imageAlt || project.title}
                          fallbackTitle={project.title}
                          fallbackMeta={`${project.category} · ${project.year}`}
                          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                      )}
                    </div>

                    <div className="pt-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-[12px] text-ink-subtle tabular-nums">
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.year}</span>
                        {project.context && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{project.context}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-display text-xl font-semibold tracking-tight text-ink group-hover:text-cobalt transition-colors duration-150">
                          {project.title}
                        </h3>
                        <ArrowUpRight
                          className="w-4 h-4 mt-1 text-ink-subtle shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cobalt"
                          aria-hidden="true"
                        />
                      </div>

                      <p className="text-[14px] leading-[1.6] text-ink-muted line-clamp-2 max-w-[60ch]">
                        {project.summary || project.overview}
                      </p>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
