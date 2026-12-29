import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ComputeSpecimen } from '../components/ComputeSpecimen';
import { EditorialImage } from '../components/EditorialImage';
import { OpticalRigViewer } from '../components/OpticalRigViewer';
import { ProjectContextTag } from '../components/ProjectContextTag';
import { type ManagedProject, usePortfolio } from '../context/PortfolioContext';
import {
  categorySectionDescription,
  categorySectionId,
  normalizeCategoryKey,
} from '../lib/projectCategories';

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
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-subtle tabular-nums">
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.year}</span>
          <ProjectContextTag context={project.context} />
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

interface CategorySectionGroup {
  category: string;
  sectionId: string;
  description: string;
  items: ManagedProject[];
}

export function WorkPage() {
  const { projects, projectCategories, models3d } = usePortfolio();
  const [activeModelId, setActiveModelId] = useState<string>('');

  const categorySections = useMemo<CategorySectionGroup[]>(() => {
    const buckets = new Map<string, { label: string; items: ManagedProject[] }>();

    for (const cat of projectCategories) {
      buckets.set(normalizeCategoryKey(cat), { label: cat, items: [] });
    }

    for (const project of projects) {
      const key = normalizeCategoryKey(project.category || 'Uncategorized');
      const existing = buckets.get(key);
      if (existing) {
        existing.items.push(project);
      } else {
        buckets.set(key, {
          label: project.category || 'Uncategorized',
          items: [project],
        });
      }
    }

    const groups: CategorySectionGroup[] = [];
    for (const { label, items } of buckets.values()) {
      if (items.length === 0) continue;
      groups.push({
        category: label,
        sectionId: categorySectionId(label),
        description: categorySectionDescription(label),
        items,
      });
    }
    return groups;
  }, [projects, projectCategories]);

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

  // Alternate section surface colors so 3D Exhibition flows cleanly after the last category band
  const exhibitionBgClass =
    categorySections.length % 2 === 0 ? 'bg-surface' : 'bg-canvas';

  return (
    <div className="w-full">
      {/* Page Header + dynamic section jump links */}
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
              Organized into dedicated sections by category, followed by the interactive 3D model
              exhibition below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {categorySections.map((group) => (
              <button
                key={group.sectionId}
                type="button"
                onClick={() => scrollToSection(group.sectionId)}
                className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt transition-colors cursor-pointer tabular-nums"
              >
                <span>
                  {group.category} ({group.items.length})
                </span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ))}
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

      {/* One dedicated section per project category */}
      {categorySections.map((group, sectionIdx) => {
        const isSurface = sectionIdx % 2 === 0;
        const surfaceOffset: 'surface' | 'canvas' = isSurface ? 'surface' : 'canvas';
        const cardBg = isSurface ? 'bg-canvas' : 'bg-surface';
        const items = group.items;

        return (
          <section
            key={group.sectionId}
            id={group.sectionId}
            className={`w-full py-16 md:py-24 border-t border-hairline scroll-mt-16 ${
              isSurface ? 'bg-surface' : 'bg-canvas'
            }`}
          >
            <div className="mx-auto max-w-[1200px] px-6 md:px-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-hairline">
                <div className="space-y-2">
                  <p
                    className={`text-[12px] font-medium tabular-nums ${
                      sectionIdx === 0 ? 'text-cobalt' : 'text-ink-subtle'
                    }`}
                  >
                    {items.length} {items.length === 1 ? 'Project' : 'Projects'}
                  </p>
                  <h2 className="font-display text-2xl md:text-[34px] font-semibold tracking-[-0.025em] text-ink leading-[1.12]">
                    {group.category}
                  </h2>
                  <p className="text-[14px] text-ink-muted max-w-[56ch]">
                    {group.description}
                  </p>
                </div>
              </div>

              <div
                className={`mt-10 grid gap-x-7 gap-y-12 ${
                  items.length === 1 && items[0].visualType !== 'specimen'
                    ? 'grid-cols-1 max-w-3xl'
                    : items.length === 2 && !items.some((i) => i.visualType === 'specimen')
                      ? 'grid-cols-1 md:grid-cols-2'
                      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {items.map((project, index) => {
                  if (project.visualType === 'specimen') {
                    return (
                      <article key={project.id} className="md:col-span-2 lg:col-span-3 pt-2">
                        <div
                          className={`w-full grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-hairline ${cardBg} transition-colors duration-150 hover:border-hairline-strong`}
                        >
                          <div className="lg:col-span-5 p-8 md:p-10 flex flex-col justify-between gap-8">
                            <div className="space-y-4">
                              <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-subtle tabular-nums">
                                <span>{project.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{project.year}</span>
                                <ProjectContextTag context={project.context} />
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

                  const nonSpecimenCount = items.filter((i) => i.visualType !== 'specimen').length;
                  const isFlagship = nonSpecimenCount >= 3 && index === 0;
                  const isFeaturedHeight = nonSpecimenCount >= 2 && index < 2;

                  return (
                    <article
                      key={project.id}
                      className={isFlagship ? 'md:col-span-2 lg:col-span-2' : 'col-span-1'}
                    >
                      <ProjectCard
                        project={project}
                        featured={isFeaturedHeight}
                        surfaceOffset={surfaceOffset}
                      />
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      {categorySections.length === 0 && (
        <section className="w-full py-20 bg-surface border-t border-hairline">
          <div className="mx-auto max-w-[1200px] px-6 md:px-10 text-center">
            <p className="text-[15px] text-ink-subtle">No projects published yet.</p>
          </div>
        </section>
      )}

      {/* Interactive 3D Model Exhibition */}
      {activeModel && (
        <section
          id="models-3d"
          className={`w-full py-16 md:py-24 border-t border-hairline scroll-mt-16 ${exhibitionBgClass}`}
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
