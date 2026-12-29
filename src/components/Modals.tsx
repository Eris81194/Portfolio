import { type FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { type ProjectItem, type PublicationItem } from '../data/portfolio';
import { ComputeSpecimen } from './ComputeSpecimen';
import { EditorialImage } from './EditorialImage';
import { ProjectContextTag } from './ProjectContextTag';
import { parseProjectContext } from '../lib/projectContext';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onOpenContact: (subject?: string) => void;
}

export function ProjectModal({
  project,
  onClose,
  onNavigate,
  onOpenContact,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate('next');
      if (e.key === 'ArrowLeft') onNavigate('prev');
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, onClose, onNavigate]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 md:p-10 bg-ink/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[1040px] max-h-[100dvh] sm:max-h-[90vh] bg-surface sm:rounded-2xl border border-hairline shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky modal bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 md:px-10 h-16 bg-surface/95 backdrop-blur-sm border-b border-hairline">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-subtle tabular-nums min-w-0">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
            <ProjectContextTag context={project.context} />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              aria-label="Previous project"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-hairline text-ink-muted hover:text-ink hover:border-hairline-strong transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              aria-label="Next project"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-hairline text-ink-muted hover:text-ink hover:border-hairline-strong transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="w-9 h-9 ml-1 inline-flex items-center justify-center rounded-lg bg-surface-muted text-ink hover:bg-ink hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-6 md:px-10 py-8 md:py-10 space-y-10">
          {/* Title & benchmark */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-8 space-y-3">
              <h2
                id="project-modal-title"
                className="font-display text-3xl md:text-[42px] font-semibold tracking-[-0.03em] text-ink leading-[1.08]"
              >
                {project.title}
              </h2>
              <p className="text-[16px] leading-[1.65] text-ink-muted max-w-[58ch]">
                {project.summary}
              </p>
            </div>
            <div className="md:col-span-4 md:text-right space-y-1">
              <p className="font-display text-2xl font-semibold text-ink tabular-nums">
                {project.outcomeMetric}
              </p>
              <p className="text-[13px] text-ink-subtle leading-snug">{project.outcomeContext}</p>
            </div>
          </div>

          {/* Primary visual */}
          <div className="w-full overflow-hidden rounded-xl border border-hairline bg-surface-muted aspect-[16/10]">
            {project.visualType === 'specimen' ? (
              <ComputeSpecimen interactive />
            ) : (
              <EditorialImage
                src={project.imageSrc}
                alt={project.imageAlt || project.title}
                fallbackTitle={project.title}
                fallbackMeta={project.context}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Technical spec strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-y border-hairline text-[13px]">
            <div className="space-y-1">
              <p className="text-ink-subtle">Context</p>
              <p className="font-medium text-ink">
                {parseProjectContext(project.context).tagLabel || '—'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-ink-subtle">Role</p>
              <p className="font-medium text-ink">{project.role}</p>
            </div>
            <div className="space-y-1">
              <p className="text-ink-subtle">Duration</p>
              <p className="font-medium text-ink tabular-nums">{project.timeline}</p>
            </div>
            <div className="space-y-1">
              <p className="text-ink-subtle">Tools &amp; Stack</p>
              <p className="font-medium text-ink">{project.stack.join(' · ')}</p>
            </div>
          </div>

          {/* Narrative */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-6 space-y-6">
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-ink">Overview</h3>
                <p className="text-[15px] leading-[1.7] text-ink-muted">{project.overview}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-ink">Technical Breakdown</h3>
                <p className="text-[15px] leading-[1.7] text-ink-muted">
                  {project.technicalDetails}
                </p>
              </div>
            </div>

            <div className="md:col-span-6 space-y-6">
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-ink">Process</h3>
                <p className="text-[15px] leading-[1.7] text-ink-muted">{project.approach}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-ink">Outcome</h3>
                <p className="text-[15px] leading-[1.7] text-ink-muted">{project.result}</p>
              </div>
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-hairline">
            <div className="flex items-center gap-5 text-[14px]">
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
              <span className="text-ink-subtle">Build notes available upon request.</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact(`Question about ${project.title}`);
              }}
              className="px-5 py-2.5 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              Ask About This Build
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PublicationModalProps {
  publication: PublicationItem | null;
  onClose: () => void;
}

export function PublicationModal({ publication, onClose }: PublicationModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [publication]);

  useEffect(() => {
    if (!publication) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [publication, onClose]);

  if (!publication) return null;

  const handleCopyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(publication.bibtex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pub-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-ink/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[760px] max-h-[100dvh] sm:max-h-[90vh] bg-surface sm:rounded-2xl border border-hairline shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 md:px-10 h-16 bg-surface/95 backdrop-blur-sm border-b border-hairline">
          <div className="flex items-center gap-2 text-[13px] text-ink-subtle tabular-nums">
            <span>{publication.type}</span>
            <span aria-hidden="true">·</span>
            <span>{publication.year}</span>
            <span aria-hidden="true">·</span>
            <span>{publication.venueShort}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publication details"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-surface-muted text-ink hover:bg-ink hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <article className="px-6 md:px-10 py-9 space-y-8">
          <div className="space-y-3">
            {publication.award && (
              <p className="text-[13px] font-medium text-cobalt">{publication.award}</p>
            )}
            <h2
              id="pub-modal-title"
              className="font-display text-2xl md:text-[32px] font-semibold tracking-[-0.025em] text-ink leading-[1.15]"
            >
              {publication.title}
            </h2>
            <p className="text-[15px] text-ink-muted">{publication.authors}</p>
            <p className="text-[14px] text-ink-subtle">{publication.venue}</p>
          </div>

          <div className="space-y-2.5 pt-6 border-t border-hairline">
            <h3 className="font-display text-base font-semibold text-ink">Abstract</h3>
            <p className="text-[15px] leading-[1.75] text-ink/90 max-w-[66ch]">
              {publication.abstract}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-base font-semibold text-ink">BibTeX Citation</h3>
              <button
                type="button"
                onClick={handleCopyBibtex}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-ink border border-hairline rounded-lg hover:border-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-cobalt" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy BibTeX</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-canvas border border-hairline text-[12px] leading-relaxed text-ink/90 overflow-x-auto font-mono">
              {publication.bibtex}
            </pre>
          </div>

          <div className="pt-6 border-t border-hairline flex flex-wrap items-center justify-between gap-4 text-[13px]">
            <a
              href={publication.doi}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-cobalt hover:text-cobalt-hover transition-colors"
            >
              <span>Reference DOI Placeholder</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="font-medium text-ink hover:text-cobalt transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}

interface ContactDrawerProps {
  open: boolean;
  defaultSubject?: string;
  onClose: () => void;
}

export function ContactDrawer({ open, defaultSubject = '', onClose }: ContactDrawerProps) {
  const { profile, submitInquiry } = usePortfolio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('Unity Development');
  const [message, setMessage] = useState(defaultSubject);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setSubmitted(false);
      setError('');
      if (defaultSubject) {
        setMessage(`${defaultSubject}\n\n`);
      }
    }
  }, [open, defaultSubject]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and a brief note.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await submitInquiry({
        name: name.trim(),
        email: email.trim(),
        topic: scope,
        message: message.trim(),
      });
      setSubmitted(true);
    } catch {
      setError('Unable to send your message right now. Please use direct email below.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-ink/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] h-full bg-surface border-l border-hairline shadow-2xl flex flex-col overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-7 h-16 border-b border-hairline flex items-center justify-between shrink-0">
          <h2
            id="contact-drawer-title"
            className="font-display text-lg font-semibold text-ink tracking-tight"
          >
            Get in Touch
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact drawer"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-surface-muted text-ink hover:bg-ink hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-7 flex-1 flex flex-col justify-between gap-8">
          {submitted ? (
            <div className="my-auto space-y-5 py-8">
              <div className="w-11 h-11 rounded-full bg-cobalt/10 text-cobalt flex items-center justify-center">
                <Check className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-ink tracking-tight">
                Message sent to {profile.name}
              </h3>
              <p className="text-[15px] leading-[1.65] text-ink-muted">
                Thank you, {name}. Your message about{' '}
                <span className="text-ink font-medium">{scope}</span> has been received privately.
                For urgent follow-ups, email{' '}
                <a
                  href={`mailto:${profile.email}`}
                  className="text-cobalt underline underline-offset-4 hover:text-cobalt-hover"
                >
                  {profile.email}
                </a>
                .
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium text-white bg-ink rounded-lg hover:bg-cobalt transition-colors cursor-pointer"
              >
                Return to Portfolio
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <p className="text-[14px] leading-[1.6] text-ink-muted">
                Open to research collaborations, technical art internships, and interactive Unity
                or exhibition commissions.
              </p>

              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-[13px] font-medium text-ink">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Chen"
                  className="w-full px-3.5 py-2.5 text-[14px] text-ink bg-canvas border border-hairline rounded-lg placeholder:text-ink-subtle/70 focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-[13px] font-medium text-ink">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@university.edu"
                  className="w-full px-3.5 py-2.5 text-[14px] text-ink bg-canvas border border-hairline rounded-lg placeholder:text-ink-subtle/70 focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-scope" className="block text-[13px] font-medium text-ink">
                  Topic
                </label>
                <select
                  id="contact-scope"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-[14px] text-ink bg-canvas border border-hairline rounded-lg focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15 transition-colors"
                >
                  <option>Unity Development</option>
                  <option>Research Collaboration</option>
                  <option>VR / Installation</option>
                  <option>Internship / Role</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-[13px] font-medium text-ink">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share context, timeline, or paper/project links."
                  className="w-full px-3.5 py-2.5 text-[14px] text-ink bg-canvas border border-hairline rounded-lg placeholder:text-ink-subtle/70 focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15 transition-colors resize-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-[13px] font-medium text-[#b91c1c]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-5 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}

          <div className="pt-6 border-t border-hairline flex items-center justify-between gap-4 text-[13px]">
            <div>
              <p className="text-ink-subtle">Direct email</p>
              <p className="font-medium text-ink">{profile.email}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-ink border border-hairline rounded-lg hover:border-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-cobalt" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
