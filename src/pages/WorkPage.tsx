import { useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ComputeSpecimen } from '../components/ComputeSpecimen';
import { EditorialImage } from '../components/EditorialImage';
import { OpticalRigViewer } from '../components/OpticalRigViewer';
import { type ManagedProject, usePortfolio } from '../context/PortfolioContext';

type OtherCategoryFilter = 'All' | 'Shaders' | 'VR & Lab';

const OTHER_FILTERS: OtherCategoryFilter[] = ['All', 'Shaders', 'VR & Lab'];

function ProjectCard({
  project,
  featured = false,
  surfaceOffset = 'surface',
}: {
  project: ManagedProject;
  featured?: boolean;
  surfaceOffset?: 'surface' | 'canvas';
}) {
  return (
    <Link
      to={`/work/${project.id}`}
      className={`group w-full flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-4 ${
        surfaceOffset === 'surface' ? 'focus-visible:ring-offset-surface' : 'focus-visible:ring-offset-canvas'
      } rounded-2xl`}
    >
      <div
        className={`w-full overflow-hidden rounded-2xl border border-hairline bg-surface-muted ${
          featured ? 'aspect-[4/3] lg:aspect-auto lg:h-[380px]' : 'aspect-[4/3]'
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
  );
}

export function WorkPage() {
  const { projects, models3d } = usePortfolio();
  const [otherFilter, setOtherFilter] = useState<OtherCategoryFilter>('All');
  const [activeModelId, setActiveModelId] = useState<string>('');

  const unityProjects = projects.filter((p) => p.category === 'Unity');
  const otherProjects = projects.filter((p) => p.category !== 'Unity');
  const visibleOtherProjects =
    otherFilter === 'All'
      ? otherProjects
      : otherProjects.filter((p) => p.category === otherFilter);

  const activeModel =
    models3d.find((m) => m.id === activeModelId) ?? models3d[0] ?? null;
  const linkedProject = activeModel?.linkedProjectId
    ? projects.find((p) => p.id === activeModel.linkedProjectId) ?? null
    : null;

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full">
      {/* Page Header + safe in-page section jump links */}
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 pt-14 pb-10 md:pt-20 md:pb-12">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-[13px] font-medium text-ink-subtle">Selected Archive · 2024–2026</p>
            <h1
              className="font-display font-semibold tracking-[-0.03em] text-ink leading-[1.06]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Projects &amp; 3D Studies
            </h1>
            <p className="text-[16px] leading-[1.65] text-ink-muted max-w-[60ch]">
              Organized across dedicated Unity builds, shader and VR lab experiments, and an
              interactive 3D model exhibition below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {unityProjects.length > 0 && (
              <button
                type="button"
                onClick={() => scrollToSection('unity-projects')}
                className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt transition-colors cursor-pointer tabular-nums"
              >
                <span>Unity Projects ({unityProjects.length})</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {otherProjects.length > 0 && (
              <button
                type="button"
                onClick={() => scrollToSection('other-projects')}
                className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt transition-colors cursor-pointer tabular-nums"
              >
                <span>Shaders, VR &amp; Lab ({otherProjects.length})</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {activeModel && (
              <button
                type="button"
                onClick={() => scrollToSection('models-3d')}
                className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt transition-colors cursor-pointer tabular-nums"
              >
                <span>3D Exhibition ({models3d.length})</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Section 1: Dedicated Unity Projects */}
      {unityProjects.length > 0 && (
        <section
          id="unity-projects"
          className="w-full py-16 md:py-24 bg-surface border-t border-hairline scroll-mt-16"
        >
          <div className="mx-auto max-w-[1200px] px-6 md:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-hairline">
              <div className="space-y-2">
                <p className="text-[12px] font-medium text-cobalt tabular-nums">
                  {unityProjects.length} {unityProjects.length === 1 ? 'Build' : 'Builds'}
                </p>
                <h2 className="font-display text-2xl md:text-[34px] font-semibold tracking-[-0.025em] text-ink leading-[1.12]">
                  Unity Projects
                </h2>
                <p className="text-[14px] text-ink-muted max-w-[56ch]">
                  Real-time environments, C# gameplay systems, and lighting pipelines built in Unity.
                </p>
              </div>
            </div>

            <div
              className={`mt-10 grid gap-x-7 gap-y-12 ${
                unityProjects.length === 1
                  ? 'grid-cols-1 max-w-3xl'
                  : unityProjects.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {unityProjects.map((project, index) => {
                const isFlagship = unityProjects.length >= 3 && index === 0;
                const isFeaturedHeight = unityProjects.length >= 2 && index < 2;
                return (
                  <article
                    key={project.id}
                    className={isFlagship ? 'md:col-span-2 lg:col-span-2' : 'col-span-1'}
                  >
                    <ProjectCard
                      project={project}
                      featured={isFeaturedHeight}
                      surfaceOffset="surface"
                    />
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 2: Shaders, VR & Lab */}
      {otherProjects.length > 0 && (
        <section
          id="other-projects"
          className="w-full py-16 md:py-24 bg-canvas border-t border-hairline scroll-mt-16"
        >
          <div className="mx-auto max-w-[1200px] px-6 md:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-hairline">
              <div className="space-y-2">
                <p className="text-[12px] font-medium text-ink-subtle tabular-nums">
                  {visibleOtherProjects.length} {visibleOtherProjects.length === 1 ? 'Study' : 'Studies'}
                </p>
                <h2 className="font-display text-2xl md:text-[32px] font-semibold tracking-[-0.025em] text-ink leading-[1.12]">
                  Shaders, VR &amp; Lab
                </h2>
                <p className="text-[14px] text-ink-muted">
                  Custom HLSL/compute graphics research and spatial prototyping experiments.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter shader and VR lab projects"
                className="inline-flex items-center gap-1 p-1 bg-surface border border-hairline rounded-lg self-start md:self-auto"
              >
                {OTHER_FILTERS.map((filter) => {
                  const isActive = otherFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setOtherFilter(filter)}
                      className={`px-3.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt ${
                        isActive
                          ? 'bg-canvas text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
              {visibleOtherProjects.map((project) => {
                const isWideSpecimen =
                  otherFilter === 'All' && project.visualType === 'specimen';

                if (isWideSpecimen) {
                  return (
                    <article key={project.id} className="md:col-span-2 lg:col-span-3 pt-2">
                      <div className="w-full grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-hairline bg-surface transition-colors duration-150 hover:border-hairline-strong">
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
                                <p className="text-[12px] text-ink-subtle">
                                  {project.outcomeContext}
                                </p>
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
                  <article key={project.id} className="col-span-1">
                    <ProjectCard project={project} surfaceOffset="canvas" />
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Interactive 3D Model Exhibition (bottom) */}
      {activeModel && (
        <section
          id="models-3d"
          className="w-full py-16 md:py-24 bg-surface border-t border-hairline scroll-mt-16"
        >
          <div className="mx-auto max-w-[1200px] px-6 md:px-10 space-y-8">
            <div className="space-y-2">
              <p className="text-[12px] font-medium text-ink-subtle tabular-nums">
                {models3d.length} {models3d.length === 1 ? 'Model' : 'Models'}
              </p>
              <h2 className="font-display text-2xl md:text-[32px] font-semibold tracking-[-0.025em] text-ink leading-[1.12]">
                3D Model Exhibition
              </h2>
              <p className="text-[14px] text-ink-muted">
                Drag to orbit, scroll to zoom, and switch finishes or camera views below.
              </p>
            </div>

            <div>
              <OpticalRigViewer
                title={activeModel.title}
                subtitle={activeModel.subtitle}
                sourceType={activeModel.sourceType}
                modelUrl={activeModel.modelUrl}
                thumbnailSrc={activeModel.thumbnailSrc}
                defaultFinish={activeModel.defaultFinish}
                heightClass="h-[460px] md:h-[560px]"
              />

              <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-hairline text-[13px]">
                <div className="space-y-1 max-w-[66ch]">
                  {activeModel.description && (
                    <p className="text-ink-muted">{activeModel.description}</p>
                  )}
                  {(activeModel.tools || activeModel.year) && (
                    <p className="text-[12px] text-ink-subtle tabular-nums">
                      {activeModel.year}
                      {activeModel.tools ? ` · ${activeModel.tools}` : ''}
                    </p>
                  )}
                </div>
                {linkedProject && (
                  <Link
                    to={`/work/${linkedProject.id}`}
                    className="inline-flex items-center gap-1.5 font-medium text-cobalt hover:text-cobalt-hover transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open {linkedProject.title}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                )}
              </div>

              {models3d.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Choose 3D model"
                  className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
                >
                  {models3d.map((model) => {
                    const isActive = model.id === activeModel.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveModelId(model.id)}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'border-cobalt bg-cobalt/5'
                            : 'border-hairline bg-canvas hover:border-hairline-strong'
                        }`}
                      >
                        <div className="w-16 aspect-[16/10] shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface-muted">
                          <EditorialImage
                            src={model.thumbnailSrc}
                            alt={model.title}
                            fallbackTitle={model.title}
                            fallbackMeta={model.year}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-[13px] font-semibold text-ink truncate">
                            {model.title}
                          </p>
                          <p className="text-[11px] text-ink-subtle tabular-nums truncate">
                            {model.year}
                            {model.sourceType === 'image-only' ? ' · Render' : ' · Interactive 3D'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
