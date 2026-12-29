import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ComputeSpecimen } from '../components/ComputeSpecimen';
import { EditorialImage } from '../components/EditorialImage';
import { OpticalRigViewer } from '../components/OpticalRigViewer';
import { ProjectContextTag } from '../components/ProjectContextTag';
import { usePortfolio } from '../context/PortfolioContext';
import { parseProjectContext } from '../lib/projectContext';

interface ProjectDetailPageProps {
  onOpenContact: (subject?: string) => void;
}

export function ProjectDetailPage({ onOpenContact }: ProjectDetailPageProps) {
  const { projects } = usePortfolio();
  const { projectId } = useParams<{ projectId: string }>();
  const currentIndex = projects.findIndex((item) => item.id === projectId);
  const project = currentIndex >= 0 ? projects[currentIndex] : null;

  if (!project) {
    return (
      <section className="mx-auto max-w-[1200px] px-6 md:px-10 py-28 space-y-6">
        <h1 className="font-display text-3xl font-semibold text-ink">Project not found</h1>
        <p className="text-ink-muted">The requested project entry does not exist in the archive.</p>
        <Link
          to="/work"
          className="inline-flex items-center gap-2 text-sm font-medium text-cobalt hover:text-cobalt-hover"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Projects</span>
        </Link>
      </section>
    );
  }

  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const showInteractiveRig = project.id === 'project-lumina';

  return (
    <article className="w-full py-12 md:py-16">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 space-y-12">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between gap-4 text-[13px] text-ink-subtle">
          <Link
            to="/work"
            className="inline-flex items-center gap-1.5 font-medium text-ink hover:text-cobalt transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>All Projects</span>
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2 tabular-nums">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
            <ProjectContextTag context={project.context} />
          </div>
        </div>

        {/* Title & benchmark */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className={`${project.outcomeMetric || project.outcomeContext ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-4`}>
            <h1
              className="font-display font-semibold tracking-[-0.03em] text-ink leading-[1.06]"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)' }}
            >
              {project.title}
            </h1>
            {project.summary && (
              <p className="text-[17px] leading-[1.65] text-ink-muted max-w-[60ch]">
                {project.summary}
              </p>
            )}
          </div>
          {(project.outcomeMetric || project.outcomeContext) && (
            <div className="lg:col-span-4 lg:text-right space-y-1">
              {project.outcomeMetric && (
                <p className="font-display text-3xl font-semibold text-ink tabular-nums">
                  {project.outcomeMetric}
                </p>
              )}
              {project.outcomeContext && (
                <p className="text-[13px] text-ink-subtle leading-snug">{project.outcomeContext}</p>
              )}
            </div>
          )}
        </div>

        {/* Primary visual / Interactive 3D rig on Project Lumina */}
        {showInteractiveRig ? (
          <OpticalRigViewer
            title="Project Lumina · Interactive Hardware Rig"
            subtitle="Explore layered sensor PCB, photodiode pods, and refractive optical prism"
            heightClass="h-[460px] md:h-[560px]"
          />
        ) : project.visualType === 'specimen' ? (
          <div className="w-full overflow-hidden rounded-2xl border border-hairline min-h-[380px]">
            <ComputeSpecimen interactive />
          </div>
        ) : (
          <div className="w-full overflow-hidden rounded-2xl border border-hairline bg-surface-muted aspect-[16/9]">
            <EditorialImage
              src={project.imageSrc}
              alt={project.imageAlt || project.title}
              fallbackTitle={project.title}
              fallbackMeta={project.context || project.category}
              priority
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Technical specifications strip (only non-empty fields) */}
        {(project.context || project.role || project.timeline || project.stack.length > 0) && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-7 border-y border-hairline text-[13px]">
            {project.context && (
              <div className="space-y-1">
                <p className="text-ink-subtle">Context</p>
                <p className="font-medium text-ink">
                  {parseProjectContext(project.context).tagLabel}
                </p>
              </div>
            )}
            {project.role && (
              <div className="space-y-1">
                <p className="text-ink-subtle">Role</p>
                <p className="font-medium text-ink">{project.role}</p>
              </div>
            )}
            {project.timeline && (
              <div className="space-y-1">
                <p className="text-ink-subtle">Duration</p>
                <p className="font-medium text-ink tabular-nums">{project.timeline}</p>
              </div>
            )}
            {project.stack.length > 0 && (
              <div className="space-y-1">
                <p className="text-ink-subtle">Tools &amp; Stack</p>
                <p className="font-medium text-ink">{project.stack.join(' · ')}</p>
              </div>
            )}
          </div>
        )}

        {/* Technical narrative */}
        {project.technicalDetails || project.approach || project.result ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14">
            <div className="md:col-span-6 space-y-8">
              <div className="space-y-2.5">
                <h2 className="font-display text-xl font-semibold text-ink">Overview</h2>
                <p className="text-[15px] leading-[1.72] text-ink-muted whitespace-pre-line">{project.overview}</p>
              </div>
              {project.technicalDetails && (
                <div className="space-y-2.5">
                  <h2 className="font-display text-xl font-semibold text-ink">Technical Breakdown</h2>
                  <p className="text-[15px] leading-[1.72] text-ink-muted whitespace-pre-line">{project.technicalDetails}</p>
                </div>
              )}
            </div>

            {(project.approach || project.result) && (
              <div className="md:col-span-6 space-y-8">
                {project.approach && (
                  <div className="space-y-2.5">
                    <h2 className="font-display text-xl font-semibold text-ink">Process</h2>
                    <p className="text-[15px] leading-[1.72] text-ink-muted whitespace-pre-line">{project.approach}</p>
                  </div>
                )}
                {project.result && (
                  <div className="space-y-2.5">
                    <h2 className="font-display text-xl font-semibold text-ink">Outcome</h2>
                    <p className="text-[15px] leading-[1.72] text-ink-muted whitespace-pre-line">{project.result}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-[68ch] space-y-2.5">
            <h2 className="font-display text-xl font-semibold text-ink">Overview</h2>
            <p className="text-[15px] leading-[1.72] text-ink-muted whitespace-pre-line">{project.overview}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-8 border-y border-hairline">
          <div className="flex flex-wrap items-center gap-5 text-[14px]">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-ink hover:text-cobalt transition-colors whitespace-nowrap"
              >
                <span>Source Repository</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            <span className="text-ink-subtle">Build documentation available upon request.</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenContact(`Question about ${project.title}`)}
            className="px-5 py-2.5 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ask About This Build
          </button>
        </div>

        {/* Previous / Next project pagination */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <Link
            to={`/work/${prevProject.id}`}
            className="group p-6 rounded-xl border border-hairline bg-surface hover:border-hairline-strong transition-colors space-y-1.5"
          >
            <p className="inline-flex items-center gap-1.5 text-[12px] text-ink-subtle">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Previous Project</span>
            </p>
            <p className="font-display text-xl font-semibold text-ink group-hover:text-cobalt transition-colors">
              {prevProject.title}
            </p>
          </Link>

          <Link
            to={`/work/${nextProject.id}`}
            className="group p-6 rounded-xl border border-hairline bg-surface hover:border-hairline-strong transition-colors space-y-1.5 sm:text-right"
          >
            <p className="inline-flex items-center gap-1.5 text-[12px] text-ink-subtle sm:justify-end">
              <span>Next Project</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </p>
            <p className="font-display text-xl font-semibold text-ink group-hover:text-cobalt transition-colors">
              {nextProject.title}
            </p>
          </Link>
        </div>
      </div>
    </article>
  );
}
