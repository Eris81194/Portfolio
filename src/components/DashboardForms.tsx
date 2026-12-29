import { type ChangeEvent, type DragEvent, type FormEvent, useRef, useState } from 'react';
import { ArrowLeft, Image as ImageIcon, Plus, Trash2, Upload, X } from 'lucide-react';
import type {
  ManagedCapability,
  ManagedCertificate,
  ManagedExperience,
  ManagedModel3D,
  ManagedProject,
  ManagedPublication,
  Model3DSourceType,
  SiteProfileData,
} from '../context/PortfolioContext';
import type { PublicationType } from '../data/portfolio';
import { resolveAssetUrl } from '../lib/assetUrl';
import { isImageDataUrl, processThumbnailUpload } from '../lib/imageUpload';
import {
  categoryExists,
  cleanCategoryLabel,
  findCanonicalCategory,
} from '../lib/projectCategories';
import {
  formatProjectContext,
  MAX_COURSE_NAME_LENGTH,
  parseProjectContext,
  PROJECT_CONTEXT_OPTIONS,
  type ProjectContextType,
} from '../lib/projectContext';
import { LIMITS } from '../lib/validation';
import { CategoryCombobox } from './CategoryCombobox';
import { ProjectContextTag } from './ProjectContextTag';

const BUNDLED_IMAGE_PRESETS = [
  { label: 'Lab Desk Portrait', path: '/src/assets/images/hero_digital_lab_1798381154755.jpg' },
  { label: 'Basalt Coast (Unity HDRP)', path: '/src/assets/images/unity_terrain_scene_1798381152798.jpg' },
  { label: 'Glass Refraction Shader', path: '/src/assets/images/unity_shader_study_1798381155309.jpg' },
  { label: 'VR Headset Prototype', path: '/src/assets/images/unity_vr_prototype_1798381154694.jpg' },
  { label: 'HCI Optical Bench', path: '/src/assets/images/lab_publication_sensor_1798381155984.jpg' },
  { label: 'Architecture Monograph', path: '/src/assets/images/project_architecture_monograph_1798380299988.jpg' },
];

const inputClass =
  'w-full px-3.5 py-2 text-[14px] text-ink bg-canvas border border-hairline rounded-lg placeholder:text-ink-subtle/70 focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15 transition-colors';
const labelClass = 'block text-[12px] font-medium text-ink-muted mb-1';

interface ProfileEditorProps {
  initial: SiteProfileData;
  onSave: (next: SiteProfileData) => Promise<void>;
}

export function ProfileEditorForm({ initial, onSave }: ProfileEditorProps) {
  const [form, setForm] = useState<SiteProfileData>(initial);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus('');
    try {
      await onSave(form);
      setStatus('Profile saved to database.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="prof-name" className={labelClass}>
            Display Name
          </label>
          <input
            id="prof-name"
            required
            maxLength={LIMITS.profile.name}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="prof-email" className={labelClass}>
            Public Contact Email
          </label>
          <input
            id="prof-email"
            type="email"
            required
            maxLength={LIMITS.profile.email}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-role" className={labelClass}>
            Role &amp; Location Line
          </label>
          <input
            id="prof-role"
            required
            maxLength={LIMITS.profile.roleLine}
            value={form.roleLine}
            onChange={(e) => setForm({ ...form, roleLine: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-headline" className={labelClass}>
            Hero Headline
          </label>
          <input
            id="prof-headline"
            required
            maxLength={LIMITS.profile.headline}
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-lead" className={labelClass}>
            Hero Lead Paragraph
          </label>
          <textarea
            id="prof-lead"
            rows={3}
            required
            maxLength={LIMITS.profile.lead}
            value={form.lead}
            onChange={(e) => setForm({ ...form, lead: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-bio-lead" className={labelClass}>
            About Page Statement
          </label>
          <textarea
            id="prof-bio-lead"
            rows={2}
            required
            maxLength={LIMITS.profile.bioLead}
            value={form.bioLead}
            onChange={(e) => setForm({ ...form, bioLead: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-bio-body" className={labelClass}>
            About Page Body
          </label>
          <textarea
            id="prof-bio-body"
            rows={4}
            required
            maxLength={LIMITS.profile.bioBody}
            value={form.bioBody}
            onChange={(e) => setForm({ ...form, bioBody: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="prof-hero-img" className={labelClass}>
            Hero Image URL or Path
          </label>
          <input
            id="prof-hero-img"
            maxLength={LIMITS.profile.heroImage}
            value={form.heroImage}
            onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="prof-hero-preset" className={labelClass}>
            Or Choose Bundled Image
          </label>
          <select
            id="prof-hero-preset"
            value=""
            onChange={(e) => {
              if (e.target.value) setForm({ ...form, heroImage: e.target.value });
            }}
            className={inputClass}
          >
            <option value="">Select preset...</option>
            {BUNDLED_IMAGE_PRESETS.map((preset) => (
              <option key={preset.path} value={preset.path}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-hero-alt" className={labelClass}>
            Hero Image Alt Text
          </label>
          <input
            id="prof-hero-alt"
            maxLength={LIMITS.profile.heroImageAlt}
            value={form.heroImageAlt}
            onChange={(e) => setForm({ ...form, heroImageAlt: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {/* Proof metrics */}
      <div className="pt-6 border-t border-hairline space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-ink">
            Hero Proof Metrics ({form.proofMetrics.length}/{LIMITS.profile.proofMetricsMax})
          </h3>
          {form.proofMetrics.length < LIMITS.profile.proofMetricsMax && (
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  proofMetrics: [...form.proofMetrics, { value: '', label: '' }],
                })
              }
              className="inline-flex items-center gap-1 text-[12px] font-medium text-cobalt hover:text-cobalt-hover cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Metric</span>
            </button>
          )}
        </div>
        <div className="space-y-2.5">
          {form.proofMetrics.map((metric, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-3 items-center">
              <input
                aria-label={`Metric ${idx + 1} value`}
                placeholder="6"
                maxLength={LIMITS.profile.metricValue}
                value={metric.value}
                onChange={(e) => {
                  const next = [...form.proofMetrics];
                  next[idx] = { ...metric, value: e.target.value };
                  setForm({ ...form, proofMetrics: next });
                }}
                className={`${inputClass} col-span-4 tabular-nums`}
              />
              <input
                aria-label={`Metric ${idx + 1} label`}
                placeholder="Unity & interactive builds"
                maxLength={LIMITS.profile.metricLabel}
                value={metric.label}
                onChange={(e) => {
                  const next = [...form.proofMetrics];
                  next[idx] = { ...metric, label: e.target.value };
                  setForm({ ...form, proofMetrics: next });
                }}
                className={`${inputClass} col-span-7`}
              />
              <button
                type="button"
                aria-label={`Remove metric ${idx + 1}`}
                onClick={() =>
                  setForm({
                    ...form,
                    proofMetrics: form.proofMetrics.filter((_, i) => i !== idx),
                  })
                }
                className="col-span-1 h-9 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Social links */}
      <div className="pt-6 border-t border-hairline space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-ink">
            Footer Links ({form.socials.length}/{LIMITS.profile.socialsMax})
          </h3>
          {form.socials.length < LIMITS.profile.socialsMax && (
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  socials: [...form.socials, { label: '', href: 'https://' }],
                })
              }
              className="inline-flex items-center gap-1 text-[12px] font-medium text-cobalt hover:text-cobalt-hover cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Link</span>
            </button>
          )}
        </div>
        <div className="space-y-2.5">
          {form.socials.map((link, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-3 items-center">
              <input
                aria-label={`Social ${idx + 1} label`}
                placeholder="GitHub"
                maxLength={LIMITS.profile.socialLabel}
                value={link.label}
                onChange={(e) => {
                  const next = [...form.socials];
                  next[idx] = { ...link, label: e.target.value };
                  setForm({ ...form, socials: next });
                }}
                className={`${inputClass} col-span-4`}
              />
              <input
                aria-label={`Social ${idx + 1} URL`}
                placeholder="https://github.com/..."
                maxLength={LIMITS.profile.socialHref}
                value={link.href}
                onChange={(e) => {
                  const next = [...form.socials];
                  next[idx] = { ...link, href: e.target.value };
                  setForm({ ...form, socials: next });
                }}
                className={`${inputClass} col-span-7`}
              />
              <button
                type="button"
                aria-label={`Remove link ${idx + 1}`}
                onClick={() =>
                  setForm({
                    ...form,
                    socials: form.socials.filter((_, i) => i !== idx),
                  })
                }
                className="col-span-1 h-9 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
        <p className="text-[13px] text-ink-muted">{status}</p>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}

interface ProjectEditorProps {
  initial: ManagedProject;
  isNew: boolean;
  categories: string[];
  onAddCategory: (name: string) => Promise<string>;
  onCancel: () => void;
  onSave: (project: ManagedProject, isNew: boolean) => Promise<void>;
}

export function ProjectEditorForm({
  initial,
  isNew,
  categories,
  onAddCategory,
  onCancel,
  onSave,
}: ProjectEditorProps) {
  const initialContext = parseProjectContext(initial.context);
  const [form, setForm] = useState<ManagedProject>(initial);
  const [contextType, setContextType] = useState<ProjectContextType>(initialContext.type);
  const [courseName, setCourseName] = useState(initialContext.courseName);
  const [customContext, setCustomContext] = useState(initialContext.customContext);
  const [stackText, setStackText] = useState(initial.stack.join(', '));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [thumbInfo, setThumbInfo] = useState('');
  const [thumbError, setThumbError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasUploadedThumb = isImageDataUrl(form.imageSrc);

  const handleThumbnailFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingThumb(true);
    setThumbError('');
    setThumbInfo('');
    try {
      const processed = await processThumbnailUpload(file);
      setForm((prev) => ({
        ...prev,
        visualType: 'photo',
        imageSrc: processed.dataUrl,
        imageAlt: prev.imageAlt?.trim() ? prev.imageAlt : `${prev.title || 'Project'} thumbnail`,
      }));
      setThumbInfo(`Uploaded (${processed.width}×${processed.height} · ~${processed.approxKb} KB)`);
    } catch (err) {
      setThumbError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploadingThumb(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleThumbnailFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    void handleThumbnailFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const parsedStack = stackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, LIMITS.project.stackMax);

      const cleanedCategory = cleanCategoryLabel(form.category);
      if (!cleanedCategory) {
        setError('Please select or enter a project category.');
        setSaving(false);
        return;
      }

      let resolvedCategory =
        findCanonicalCategory(categories, cleanedCategory) ?? cleanedCategory;
      if (!categoryExists(categories, cleanedCategory)) {
        resolvedCategory = await onAddCategory(cleanedCategory);
      }

      await onSave(
        { ...form, category: resolvedCategory || cleanedCategory, stack: parsedStack },
        isNew
      );
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Projects</span>
      </button>

      <h3 className="font-display text-2xl font-semibold text-ink">
        {isNew ? 'New Project' : `Edit ${initial.title}`}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="proj-title" className={labelClass}>Title *</label>
          <input
            id="proj-title"
            required
            maxLength={LIMITS.project.title}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="proj-context" className={labelClass}>Context (optional)</label>
          <select
            id="proj-context"
            value={contextType}
            onChange={(e) => {
              const nextType = e.target.value as ProjectContextType;
              setContextType(nextType);
              const detail =
                nextType === 'Course Work'
                  ? courseName
                  : nextType === 'Custom'
                    ? customContext
                    : '';
              if (nextType !== 'Course Work') {
                setCourseName('');
              }
              if (nextType !== 'Custom') {
                setCustomContext('');
              }
              setForm((prev) => ({
                ...prev,
                context: formatProjectContext(nextType, detail),
              }));
            }}
            className={inputClass}
          >
            <option value="">Not specified</option>
            {PROJECT_CONTEXT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        {contextType === 'Course Work' && (
          <div className="md:col-span-2">
            <label htmlFor="proj-course-name" className={labelClass}>
              Course Work Name
            </label>
            <input
              id="proj-course-name"
              maxLength={MAX_COURSE_NAME_LENGTH}
              value={courseName}
              placeholder="e.g., Computer Graphics, Game Programming"
              onChange={(e) => {
                const nextName = e.target.value;
                setCourseName(nextName);
                setForm((prev) => ({
                  ...prev,
                  context: formatProjectContext('Course Work', nextName),
                }));
              }}
              className={inputClass}
            />
            {form.context && (
              <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-subtle">
                <span>Tag preview:</span>
                <ProjectContextTag context={form.context} />
              </div>
            )}
          </div>
        )}
        {contextType === 'Custom' && (
          <div className="md:col-span-2">
            <label htmlFor="proj-custom-context" className={labelClass}>
              Custom Context
            </label>
            <input
              id="proj-custom-context"
              maxLength={LIMITS.project.context}
              value={customContext}
              placeholder="e.g., Hackathon, Freelance, Client Project, Open Source"
              onChange={(e) => {
                const nextCustom = e.target.value;
                setCustomContext(nextCustom);
                setForm((prev) => ({
                  ...prev,
                  context: formatProjectContext('Custom', nextCustom),
                }));
              }}
              className={inputClass}
            />
            {form.context && (
              <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-subtle">
                <span>Tag preview:</span>
                <ProjectContextTag context={form.context} />
              </div>
            )}
          </div>
        )}
        <div>
          <label htmlFor="proj-category" className={labelClass}>Category *</label>
          <CategoryCombobox
            id="proj-category"
            required
            value={form.category}
            options={categories}
            onChange={(nextCategory) => setForm({ ...form, category: nextCategory })}
            onCreateCategory={onAddCategory}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="proj-year" className={labelClass}>Year *</label>
            <input
              id="proj-year"
              required
              minLength={4}
              maxLength={LIMITS.project.year}
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="proj-order" className={labelClass}>Sort Order</label>
            <input
              id="proj-order"
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="proj-role" className={labelClass}>Your Role (optional)</label>
          <input
            id="proj-role"
            maxLength={LIMITS.project.role}
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="proj-timeline" className={labelClass}>Duration (optional)</label>
          <input
            id="proj-timeline"
            maxLength={LIMITS.project.timeline}
            value={form.timeline}
            onChange={(e) => setForm({ ...form, timeline: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="proj-stack" className={labelClass}>Tools &amp; Stack (optional, comma-separated)</label>
          <input
            id="proj-stack"
            value={stackText}
            onChange={(e) => setStackText(e.target.value)}
            placeholder="Unity 6, C#, HLSL, OpenXR"
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="proj-summary" className={labelClass}>Card Summary (optional — defaults to Overview)</label>
          <textarea
            id="proj-summary"
            rows={2}
            maxLength={LIMITS.project.summary}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="proj-visual" className={labelClass}>Visual Display</label>
          <select
            id="proj-visual"
            value={form.visualType}
            onChange={(e) =>
              setForm({ ...form, visualType: e.target.value as 'photo' | 'specimen' })
            }
            className={inputClass}
          >
            <option value="photo">Photograph / Render</option>
            <option value="specimen">Compute Pipeline Specimen</option>
          </select>
        </div>
        <div className="flex items-end pb-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(form.featured)}
            onClick={() => setForm({ ...form, featured: !form.featured })}
            className="inline-flex items-center gap-3 text-[13px] font-medium text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 rounded-lg py-1"
          >
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                form.featured
                  ? 'bg-cobalt border-cobalt'
                  : 'bg-surface-muted border-hairline-strong'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  form.featured ? 'translate-x-[18px]' : 'translate-x-[2px]'
                }`}
              />
            </span>
            <span>Show in Selected Highlights</span>
          </button>
        </div>
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className={labelClass + ' mb-0'}>Thumbnail Image</label>
            {form.imageSrc && (
              <button
                type="button"
                onClick={() => {
                  setForm({ ...form, imageSrc: '' });
                  setThumbInfo('');
                  setThumbError('');
                }}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-subtle hover:text-[#b91c1c] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`p-4 rounded-xl border border-dashed transition-colors flex flex-col sm:flex-row gap-4 items-start sm:items-center ${
              dragActive
                ? 'border-cobalt bg-cobalt/5'
                : 'border-hairline-strong bg-canvas'
            }`}
          >
            <div className="w-full sm:w-44 aspect-[16/10] shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface-muted flex items-center justify-center">
              {form.imageSrc ? (
                <img
                  src={resolveAssetUrl(form.imageSrc)}
                  alt={form.imageAlt || `${form.title || 'Project'} preview`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-ink-subtle">
                  <ImageIcon className="w-5 h-5" aria-hidden="true" />
                  <span className="text-[11px]">No thumbnail</span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  id="proj-img-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <button
                  type="button"
                  disabled={uploadingThumb}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {uploadingThumb
                      ? 'Optimizing...'
                      : form.imageSrc
                        ? 'Replace Thumbnail'
                        : 'Upload Thumbnail'}
                  </span>
                </button>
                <span className="text-[12px] text-ink-subtle">
                  or drag &amp; drop JPG, PNG, WebP
                </span>
              </div>

              {thumbInfo ? (
                <p className="text-[12px] text-cobalt font-medium tabular-nums">{thumbInfo}</p>
              ) : hasUploadedThumb ? (
                <p className="text-[12px] text-ink-muted">
                  Custom uploaded thumbnail stored in your database.
                </p>
              ) : (
                <p className="text-[12px] text-ink-subtle">
                  Automatically resized to max 960px and compressed for fast loading.
                </p>
              )}

              {thumbError && (
                <p role="alert" className="text-[12px] font-medium text-[#b91c1c]">
                  {thumbError}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label htmlFor="proj-img" className={labelClass}>
                Or Paste Image URL / Path
              </label>
              <input
                id="proj-img"
                maxLength={LIMITS.project.imageSrc}
                value={hasUploadedThumb ? '' : form.imageSrc ?? ''}
                placeholder={hasUploadedThumb ? 'Using uploaded file (paste URL to replace)' : 'https://... or /src/assets/images/...'}
                onChange={(e) => {
                  setThumbInfo('');
                  setThumbError('');
                  setForm({ ...form, imageSrc: e.target.value });
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="proj-img-preset" className={labelClass}>
                Or Choose Bundled Render
              </label>
              <select
                id="proj-img-preset"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    setThumbInfo('');
                    setThumbError('');
                    setForm({ ...form, imageSrc: e.target.value });
                  }
                }}
                className={inputClass}
              >
                <option value="">Select preset...</option>
                {BUNDLED_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.path} value={preset.path}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="proj-alt" className={labelClass}>Image Alt Text</label>
          <input
            id="proj-alt"
            maxLength={LIMITS.project.imageAlt}
            value={form.imageAlt ?? ''}
            onChange={(e) => setForm({ ...form, imageAlt: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="proj-metric" className={labelClass}>Headline Metric</label>
          <input
            id="proj-metric"
            maxLength={LIMITS.project.outcomeMetric}
            value={form.outcomeMetric}
            onChange={(e) => setForm({ ...form, outcomeMetric: e.target.value })}
            placeholder="72 fps @ 1440p"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="proj-metric-ctx" className={labelClass}>Metric Context</label>
          <input
            id="proj-metric-ctx"
            maxLength={LIMITS.project.outcomeContext}
            value={form.outcomeContext}
            onChange={(e) => setForm({ ...form, outcomeContext: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="proj-repo" className={labelClass}>Source Repository URL (optional)</label>
          <input
            id="proj-repo"
            maxLength={LIMITS.project.repoUrl}
            value={form.repoUrl ?? ''}
            onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
            placeholder="https://github.com/..."
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="proj-overview" className={labelClass}>Overview *</label>
          <textarea
            id="proj-overview"
            rows={3}
            required
            maxLength={LIMITS.project.overview}
            value={form.overview}
            onChange={(e) => setForm({ ...form, overview: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="proj-tech" className={labelClass}>Technical Breakdown (optional)</label>
          <textarea
            id="proj-tech"
            rows={3}
            maxLength={LIMITS.project.technicalDetails}
            value={form.technicalDetails}
            onChange={(e) => setForm({ ...form, technicalDetails: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="proj-approach" className={labelClass}>Process (optional)</label>
          <textarea
            id="proj-approach"
            rows={3}
            maxLength={LIMITS.project.approach}
            value={form.approach}
            onChange={(e) => setForm({ ...form, approach: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="proj-result" className={labelClass}>Outcome (optional)</label>
          <textarea
            id="proj-result"
            rows={3}
            maxLength={LIMITS.project.result}
            value={form.result}
            onChange={(e) => setForm({ ...form, result: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {error && <p className="text-[13px] font-medium text-[#b91c1c]">{error}</p>}

      <div className="pt-4 border-t border-hairline flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-ink border border-hairline rounded-lg hover:border-hairline-strong cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : isNew ? 'Create Project' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

interface PublicationEditorProps {
  initial: ManagedPublication;
  isNew: boolean;
  onCancel: () => void;
  onSave: (pub: ManagedPublication, isNew: boolean) => Promise<void>;
}

export function PublicationEditorForm({ initial, isNew, onCancel, onSave }: PublicationEditorProps) {
  const [form, setForm] = useState<ManagedPublication>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(form, isNew);
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save publication.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Publications</span>
      </button>

      <h3 className="font-display text-2xl font-semibold text-ink">
        {isNew ? 'New Publication' : 'Edit Publication'}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label htmlFor="pub-title" className={labelClass}>Paper Title</label>
          <input
            id="pub-title"
            required
            maxLength={LIMITS.publication.title}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pub-authors" className={labelClass}>Authors</label>
          <input
            id="pub-authors"
            required
            maxLength={LIMITS.publication.authors}
            value={form.authors}
            onChange={(e) => setForm({ ...form, authors: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pub-venue" className={labelClass}>Full Venue / Conference Name</label>
          <input
            id="pub-venue"
            required
            maxLength={LIMITS.publication.venue}
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="pub-venue-short" className={labelClass}>Short Venue Label</label>
          <input
            id="pub-venue-short"
            required
            maxLength={LIMITS.publication.venueShort}
            value={form.venueShort}
            onChange={(e) => setForm({ ...form, venueShort: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="pub-type" className={labelClass}>Publication Type</label>
          <select
            id="pub-type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as PublicationType })}
            className={inputClass}
          >
            <option value="Conference">Conference</option>
            <option value="Workshop">Workshop</option>
            <option value="Poster & Demo">Poster &amp; Demo</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pub-year" className={labelClass}>Year</label>
            <input
              id="pub-year"
              required
              minLength={4}
              maxLength={LIMITS.publication.year}
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="pub-order" className={labelClass}>Sort Order</label>
            <input
              id="pub-order"
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="pub-award" className={labelClass}>Award / Recognition (optional)</label>
          <input
            id="pub-award"
            maxLength={LIMITS.publication.award}
            value={form.award ?? ''}
            onChange={(e) => setForm({ ...form, award: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pub-takeaway" className={labelClass}>Key Takeaway (1 line)</label>
          <input
            id="pub-takeaway"
            required
            maxLength={LIMITS.publication.keyTakeaway}
            value={form.keyTakeaway}
            onChange={(e) => setForm({ ...form, keyTakeaway: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pub-abstract" className={labelClass}>Abstract</label>
          <textarea
            id="pub-abstract"
            rows={5}
            required
            maxLength={LIMITS.publication.abstract}
            value={form.abstract}
            onChange={(e) => setForm({ ...form, abstract: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pub-doi" className={labelClass}>DOI / PDF URL</label>
          <input
            id="pub-doi"
            maxLength={LIMITS.publication.doi}
            value={form.doi}
            onChange={(e) => setForm({ ...form, doi: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pub-bibtex" className={labelClass}>BibTeX Entry</label>
          <textarea
            id="pub-bibtex"
            rows={6}
            maxLength={LIMITS.publication.bibtex}
            value={form.bibtex}
            onChange={(e) => setForm({ ...form, bibtex: e.target.value })}
            className={`${inputClass} font-mono text-[12px]`}
          />
        </div>
      </div>

      {error && <p className="text-[13px] font-medium text-[#b91c1c]">{error}</p>}

      <div className="pt-4 border-t border-hairline flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-ink border border-hairline rounded-lg hover:border-hairline-strong cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : isNew ? 'Add Publication' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

interface CapabilityEditorProps {
  initial: ManagedCapability;
  isNew: boolean;
  onCancel: () => void;
  onSave: (cap: ManagedCapability, isNew: boolean) => Promise<void>;
}

export function CapabilityEditorForm({ initial, isNew, onCancel, onSave }: CapabilityEditorProps) {
  const [form, setForm] = useState<ManagedCapability>(initial);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form, isNew);
      onCancel();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-5 rounded-xl bg-canvas border border-hairline">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-2">
          <label className={labelClass}>Index</label>
          <input
            required
            maxLength={LIMITS.capability.index}
            value={form.index}
            onChange={(e) => setForm({ ...form, index: e.target.value })}
            className={`${inputClass} tabular-nums`}
          />
        </div>
        <div className="md:col-span-8">
          <label className={labelClass}>Title</label>
          <input
            required
            maxLength={LIMITS.capability.title}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>Order</label>
          <input
            type="number"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
            className={`${inputClass} tabular-nums`}
          />
        </div>
        <div className="md:col-span-12">
          <label className={labelClass}>Description</label>
          <textarea
            rows={2}
            required
            maxLength={LIMITS.capability.description}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-12">
          <label className={labelClass}>Tools</label>
          <input
            required
            maxLength={LIMITS.capability.tools}
            value={form.tools}
            onChange={(e) => setForm({ ...form, tools: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3.5 py-1.5 text-[13px] font-medium text-ink border border-hairline rounded-lg cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-1.5 text-[13px] font-medium text-white bg-cobalt rounded-lg disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}

interface ExperienceEditorProps {
  initial: ManagedExperience;
  isNew: boolean;
  onCancel: () => void;
  onSave: (exp: ManagedExperience, isNew: boolean) => Promise<void>;
}

export function ExperienceEditorForm({ initial, isNew, onCancel, onSave }: ExperienceEditorProps) {
  const [form, setForm] = useState<ManagedExperience>(initial);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form, isNew);
      onCancel();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-5 rounded-xl bg-canvas border border-hairline">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-3">
          <label className={labelClass}>Period</label>
          <input
            required
            maxLength={LIMITS.experience.period}
            value={form.period}
            onChange={(e) => setForm({ ...form, period: e.target.value })}
            className={`${inputClass} tabular-nums`}
          />
        </div>
        <div className="md:col-span-7">
          <label className={labelClass}>Role</label>
          <input
            required
            maxLength={LIMITS.experience.role}
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>Order</label>
          <input
            type="number"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
            className={`${inputClass} tabular-nums`}
          />
        </div>
        <div className="md:col-span-7">
          <label className={labelClass}>Organization / Lab</label>
          <input
            required
            maxLength={LIMITS.experience.organization}
            value={form.organization}
            onChange={(e) => setForm({ ...form, organization: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-5">
          <label className={labelClass}>Location</label>
          <input
            required
            maxLength={LIMITS.experience.location}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-12">
          <label className={labelClass}>Summary Note</label>
          <textarea
            rows={2}
            required
            maxLength={LIMITS.experience.note}
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3.5 py-1.5 text-[13px] font-medium text-ink border border-hairline rounded-lg cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-1.5 text-[13px] font-medium text-white bg-cobalt rounded-lg disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}

interface Model3DEditorProps {
  initial: ManagedModel3D;
  isNew: boolean;
  projects: ManagedProject[];
  onCancel: () => void;
  onSave: (model: ManagedModel3D, isNew: boolean) => Promise<void>;
}

export function Model3DEditorForm({
  initial,
  isNew,
  projects,
  onCancel,
  onSave,
}: Model3DEditorProps) {
  const [form, setForm] = useState<ManagedModel3D>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [thumbInfo, setThumbInfo] = useState('');
  const [thumbError, setThumbError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasUploadedThumb = isImageDataUrl(form.thumbnailSrc);

  const handleThumbFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingThumb(true);
    setThumbError('');
    setThumbInfo('');
    try {
      const processed = await processThumbnailUpload(file);
      setForm((prev) => ({ ...prev, thumbnailSrc: processed.dataUrl }));
      setThumbInfo(`Uploaded (${processed.width}×${processed.height} · ~${processed.approxKb} KB)`);
    } catch (err) {
      setThumbError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploadingThumb(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.sourceType === 'glb-url' && !form.modelUrl.trim()) {
      setError('Please enter a direct .glb or .gltf model URL, or choose another display mode.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(form, isNew);
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save 3D model.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to 3D Models</span>
      </button>

      <h3 className="font-display text-2xl font-semibold text-ink">
        {isNew ? 'New 3D Model' : `Edit ${initial.title}`}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label htmlFor="m3d-title" className={labelClass}>Title *</label>
          <input
            id="m3d-title"
            required
            maxLength={LIMITS.model3d.title}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Modular Mech Turret"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="m3d-subtitle" className={labelClass}>Viewer Subtitle (optional)</label>
          <input
            id="m3d-subtitle"
            maxLength={LIMITS.model3d.subtitle}
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            placeholder="Hard-surface study · Drag to orbit · Press H to toggle controls"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="m3d-source" className={labelClass}>3D Source Mode *</label>
          <select
            id="m3d-source"
            value={form.sourceType}
            onChange={(e) =>
              setForm({ ...form, sourceType: e.target.value as Model3DSourceType })
            }
            className={inputClass}
          >
            <option value="optical-rig">Built-in Interactive Optical Rig</option>
            <option value="glb-url">Custom .glb / .gltf File URL</option>
            <option value="image-only">Render Preview Image Only</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="m3d-year" className={labelClass}>Year *</label>
            <input
              id="m3d-year"
              required
              minLength={4}
              maxLength={LIMITS.model3d.year}
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="m3d-order" className={labelClass}>Sort Order</label>
            <input
              id="m3d-order"
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>

        {form.sourceType === 'glb-url' && (
          <div className="md:col-span-2">
            <label htmlFor="m3d-url" className={labelClass}>
              Direct .glb / .gltf URL *
            </label>
            <input
              id="m3d-url"
              required
              maxLength={LIMITS.model3d.modelUrl}
              value={form.modelUrl}
              onChange={(e) => setForm({ ...form, modelUrl: e.target.value })}
              placeholder="https://example.com/models/asset.glb"
              className={inputClass}
            />
            <p className="text-[11px] text-ink-subtle mt-1">
              Host the file somewhere with CORS enabled (e.g. GitHub raw/Pages, Cloudflare R2, or Sketchfab export).
            </p>
          </div>
        )}

        <div>
          <label htmlFor="m3d-finish" className={labelClass}>Default Finish</label>
          <select
            id="m3d-finish"
            value={form.defaultFinish}
            onChange={(e) =>
              setForm({
                ...form,
                defaultFinish: e.target.value as ManagedModel3D['defaultFinish'],
              })
            }
            className={inputClass}
          >
            <option value="matte">Lab Matte</option>
            <option value="titanium">Titanium</option>
            <option value="wireframe">Wireframe</option>
          </select>
        </div>

        <div>
          <label htmlFor="m3d-linked" className={labelClass}>Linked Project (optional)</label>
          <select
            id="m3d-linked"
            value={form.linkedProjectId}
            onChange={(e) => setForm({ ...form, linkedProjectId: e.target.value })}
            className={inputClass}
          >
            <option value="">None</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="m3d-tools" className={labelClass}>Software / Tools (optional)</label>
          <input
            id="m3d-tools"
            maxLength={LIMITS.model3d.tools}
            value={form.tools}
            onChange={(e) => setForm({ ...form, tools: e.target.value })}
            placeholder="Blender, Substance Painter, Three.js"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className={labelClass + ' mb-0'}>
              {form.sourceType === 'image-only' ? 'Render Image' : 'Thumbnail Preview (optional)'}
            </label>
            {form.thumbnailSrc && (
              <button
                type="button"
                onClick={() => {
                  setForm({ ...form, thumbnailSrc: '' });
                  setThumbInfo('');
                  setThumbError('');
                }}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-subtle hover:text-[#b91c1c] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              void handleThumbFile(e.dataTransfer.files?.[0]);
            }}
            className={`p-4 rounded-xl border border-dashed transition-colors flex flex-col sm:flex-row gap-4 items-start sm:items-center ${
              dragActive ? 'border-cobalt bg-cobalt/5' : 'border-hairline-strong bg-canvas'
            }`}
          >
            <div className="w-full sm:w-44 aspect-[16/10] shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface-muted flex items-center justify-center">
              {form.thumbnailSrc ? (
                <img
                  src={resolveAssetUrl(form.thumbnailSrc)}
                  alt={form.title || '3D model thumbnail'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-ink-subtle">
                  <ImageIcon className="w-5 h-5" aria-hidden="true" />
                  <span className="text-[11px]">No thumbnail</span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  id="m3d-img-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => void handleThumbFile(e.target.files?.[0])}
                  className="sr-only"
                />
                <button
                  type="button"
                  disabled={uploadingThumb}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {uploadingThumb
                      ? 'Optimizing...'
                      : form.thumbnailSrc
                        ? 'Replace Image'
                        : 'Upload Image'}
                  </span>
                </button>
                <span className="text-[12px] text-ink-subtle">or drag &amp; drop</span>
              </div>
              {thumbInfo ? (
                <p className="text-[12px] text-cobalt font-medium tabular-nums">{thumbInfo}</p>
              ) : hasUploadedThumb ? (
                <p className="text-[12px] text-ink-muted">Custom uploaded image stored in your database.</p>
              ) : (
                <p className="text-[12px] text-ink-subtle">
                  Shown in the 3D model switcher cards on the Projects page.
                </p>
              )}
              {thumbError && (
                <p role="alert" className="text-[12px] font-medium text-[#b91c1c]">
                  {thumbError}
                </p>
              )}
            </div>
          </div>

          <input
            aria-label="Thumbnail image URL or path"
            maxLength={LIMITS.model3d.thumbnailSrc}
            value={hasUploadedThumb ? '' : form.thumbnailSrc}
            placeholder={hasUploadedThumb ? 'Using uploaded file (paste URL to replace)' : 'Or paste render image URL...'}
            onChange={(e) => {
              setThumbInfo('');
              setThumbError('');
              setForm({ ...form, thumbnailSrc: e.target.value });
            }}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="m3d-desc" className={labelClass}>Description / Notes (optional)</label>
          <textarea
            id="m3d-desc"
            rows={3}
            maxLength={LIMITS.model3d.description}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Polycount, texturing workflow, lighting notes, or rig features..."
            className={inputClass}
          />
        </div>
      </div>

      {error && <p className="text-[13px] font-medium text-[#b91c1c]">{error}</p>}

      <div className="pt-4 border-t border-hairline flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-ink border border-hairline rounded-lg hover:border-hairline-strong cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || uploadingThumb}
          className="px-5 py-2 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : isNew ? 'Add 3D Model' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

interface CertificateEditorProps {
  initial: ManagedCertificate;
  isNew: boolean;
  onCancel: () => void;
  onSave: (cert: ManagedCertificate, isNew: boolean) => Promise<void>;
}

export function CertificateEditorForm({
  initial,
  isNew,
  onCancel,
  onSave,
}: CertificateEditorProps) {
  const [form, setForm] = useState<ManagedCertificate>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [imgInfo, setImgInfo] = useState('');
  const [imgError, setImgError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasUploadedImg = isImageDataUrl(form.imageSrc);

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingImg(true);
    setImgError('');
    setImgInfo('');
    try {
      const processed = await processThumbnailUpload(file);
      setForm((prev) => ({ ...prev, imageSrc: processed.dataUrl }));
      setImgInfo(`Uploaded (${processed.width}×${processed.height} · ~${processed.approxKb} KB)`);
    } catch (err) {
      setImgError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploadingImg(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const urlTrimmed = form.credentialUrl.trim();
    if (urlTrimmed && !/^https?:\/\//i.test(urlTrimmed)) {
      setError('Verification URL must start with https:// or http://.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(form, isNew);
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save certificate.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Certificates</span>
      </button>

      <h3 className="font-display text-2xl font-semibold text-ink">
        {isNew ? 'Add Certificate' : `Edit ${initial.title}`}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label htmlFor="cert-title" className={labelClass}>Certificate Title *</label>
          <input
            id="cert-title"
            required
            maxLength={LIMITS.certificate.title}
            value={form.title}
            placeholder="e.g., Unity Certified Associate: Programmer"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="cert-issuer" className={labelClass}>Issuing Organization *</label>
          <input
            id="cert-issuer"
            required
            maxLength={LIMITS.certificate.issuer}
            value={form.issuer}
            placeholder="e.g., Unity Technologies, NCCU, Coursera"
            onChange={(e) => setForm({ ...form, issuer: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="cert-year" className={labelClass}>Year / Date *</label>
            <input
              id="cert-year"
              required
              minLength={4}
              maxLength={LIMITS.certificate.year}
              value={form.year}
              placeholder="2026"
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="cert-order" className={labelClass}>Sort Order</label>
            <input
              id="cert-order"
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cert-id" className={labelClass}>Credential ID (optional)</label>
          <input
            id="cert-id"
            maxLength={LIMITS.certificate.credentialId}
            value={form.credentialId}
            placeholder="e.g., UC-XXXX-XXXX"
            onChange={(e) => setForm({ ...form, credentialId: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="cert-url" className={labelClass}>Verification URL (optional)</label>
          <input
            id="cert-url"
            type="url"
            maxLength={LIMITS.certificate.credentialUrl}
            value={form.credentialUrl}
            placeholder="https://..."
            onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className={`${labelClass} mb-0`}>Badge or Certificate Image (optional)</label>
            {form.imageSrc && (
              <button
                type="button"
                onClick={() => {
                  setForm({ ...form, imageSrc: '' });
                  setImgInfo('');
                  setImgError('');
                }}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-subtle hover:text-[#b91c1c] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              void handleImageFile(e.dataTransfer.files?.[0]);
            }}
            className={`p-4 rounded-xl border border-dashed transition-colors flex flex-col sm:flex-row gap-4 items-start sm:items-center ${
              dragActive ? 'border-cobalt bg-cobalt/5' : 'border-hairline-strong bg-canvas'
            }`}
          >
            <div className="w-full sm:w-36 aspect-[16/10] shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface-muted flex items-center justify-center">
              {form.imageSrc ? (
                <img
                  src={resolveAssetUrl(form.imageSrc)}
                  alt={`${form.title || 'Certificate'} preview`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-ink-subtle">
                  <ImageIcon className="w-5 h-5" aria-hidden="true" />
                  <span className="text-[11px]">No image</span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  id="cert-img-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => void handleImageFile(e.target.files?.[0])}
                  className="sr-only"
                />
                <button
                  type="button"
                  disabled={uploadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {uploadingImg
                      ? 'Optimizing...'
                      : form.imageSrc
                        ? 'Replace Image'
                        : 'Upload Image'}
                  </span>
                </button>
                <span className="text-[12px] text-ink-subtle">or drag &amp; drop</span>
              </div>

              {imgInfo ? (
                <p className="text-[12px] text-cobalt font-medium tabular-nums">{imgInfo}</p>
              ) : hasUploadedImg ? (
                <p className="text-[12px] text-ink-muted">Uploaded image stored in your database.</p>
              ) : (
                <p className="text-[12px] text-ink-subtle">
                  Optional badge, diploma scan, or course thumbnail shown on your About page.
                </p>
              )}

              {imgError && (
                <p role="alert" className="text-[12px] font-medium text-[#b91c1c]">
                  {imgError}
                </p>
              )}
            </div>
          </div>

          <input
            aria-label="Certificate image URL or path"
            maxLength={LIMITS.certificate.imageSrc}
            value={hasUploadedImg ? '' : form.imageSrc}
            placeholder={hasUploadedImg ? 'Using uploaded file (paste URL to replace)' : 'Or paste image URL...'}
            onChange={(e) => {
              setImgInfo('');
              setImgError('');
              setForm({ ...form, imageSrc: e.target.value });
            }}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="cert-note" className={labelClass}>Notes (optional)</label>
          <textarea
            id="cert-note"
            rows={2}
            maxLength={LIMITS.certificate.note}
            value={form.note}
            placeholder="Distinction, score, specialization focus, or brief context..."
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {error && <p className="text-[13px] font-medium text-[#b91c1c]">{error}</p>}

      <div className="pt-4 border-t border-hairline flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-ink border border-hairline rounded-lg hover:border-hairline-strong cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || uploadingImg}
          className="px-5 py-2 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : isNew ? 'Add Certificate' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

interface AboutIntroEditorProps {
  initial: SiteProfileData;
  onSave: (next: SiteProfileData) => Promise<void>;
}

export function AboutIntroEditorForm({ initial, onSave }: AboutIntroEditorProps) {
  const [form, setForm] = useState<SiteProfileData>(initial);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [imgInfo, setImgInfo] = useState('');
  const [imgError, setImgError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasCustomImage = Boolean(form.aboutImage.trim());
  const hasUploadedImg = isImageDataUrl(form.aboutImage);
  const previewSrc = hasCustomImage ? form.aboutImage : form.heroImage;

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingImg(true);
    setImgError('');
    setImgInfo('');
    try {
      const processed = await processThumbnailUpload(file);
      setForm((prev) => ({ ...prev, aboutImage: processed.dataUrl }));
      setImgInfo(`Uploaded (${processed.width}×${processed.height} · ~${processed.approxKb} KB)`);
    } catch (err) {
      setImgError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploadingImg(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus('');
    try {
      await onSave(form);
      setStatus('About page intro saved.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Failed to save About page intro.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="about-title" className={labelClass}>
            Page Heading
          </label>
          <input
            id="about-title"
            required
            maxLength={LIMITS.profile.aboutTitle}
            value={form.aboutTitle}
            placeholder="About & Lab Focus"
            onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="about-role-line" className={labelClass}>
            Subtitle / Role &amp; Location Line
          </label>
          <input
            id="about-role-line"
            required
            maxLength={LIMITS.profile.roleLine}
            value={form.roleLine}
            onChange={(e) => setForm({ ...form, roleLine: e.target.value })}
            className={inputClass}
          />
          <p className="mt-1 text-[11px] text-ink-subtle">
            Shared with your Home page header line.
          </p>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="about-bio-lead" className={labelClass}>
            Opening Statement
          </label>
          <textarea
            id="about-bio-lead"
            rows={2}
            required
            maxLength={LIMITS.profile.bioLead}
            value={form.bioLead}
            onChange={(e) => setForm({ ...form, bioLead: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="about-bio-body" className={labelClass}>
            Bio Body Paragraph
          </label>
          <textarea
            id="about-bio-body"
            rows={4}
            required
            maxLength={LIMITS.profile.bioBody}
            value={form.bioBody}
            onChange={(e) => setForm({ ...form, bioBody: e.target.value })}
            className={inputClass}
          />
        </div>

        {/* Dedicated About portrait image */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className={`${labelClass} mb-0`}>About Page Portrait (optional)</label>
            {hasCustomImage && (
              <button
                type="button"
                onClick={() => {
                  setForm({ ...form, aboutImage: '' });
                  setImgInfo('');
                  setImgError('');
                }}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-subtle hover:text-[#b91c1c] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use Hero Image</span>
              </button>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              void handleImageFile(e.dataTransfer.files?.[0]);
            }}
            className={`p-4 rounded-xl border border-dashed transition-colors flex flex-col sm:flex-row gap-4 items-start sm:items-center ${
              dragActive ? 'border-cobalt bg-cobalt/5' : 'border-hairline-strong bg-canvas'
            }`}
          >
            <div className="w-28 aspect-[3/4] shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface-muted flex items-center justify-center">
              {previewSrc ? (
                <img
                  src={resolveAssetUrl(previewSrc)}
                  alt={form.aboutImageAlt || form.heroImageAlt || form.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-5 h-5 text-ink-subtle" aria-hidden="true" />
              )}
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  id="about-img-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => void handleImageFile(e.target.files?.[0])}
                  className="sr-only"
                />
                <button
                  type="button"
                  disabled={uploadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {uploadingImg
                      ? 'Optimizing...'
                      : hasCustomImage
                        ? 'Replace Portrait'
                        : 'Upload Portrait'}
                  </span>
                </button>
                <span className="text-[12px] text-ink-subtle">or drag &amp; drop JPG, PNG, WebP</span>
              </div>

              {imgInfo ? (
                <p className="text-[12px] text-cobalt font-medium tabular-nums">{imgInfo}</p>
              ) : hasUploadedImg ? (
                <p className="text-[12px] text-ink-muted">Custom portrait stored in your database.</p>
              ) : hasCustomImage ? (
                <p className="text-[12px] text-ink-muted">Using custom About page image URL.</p>
              ) : (
                <p className="text-[12px] text-ink-subtle">
                  Currently reusing your Home Hero image. Upload or paste a URL to use a separate photo here.
                </p>
              )}

              {imgError && (
                <p role="alert" className="text-[12px] font-medium text-[#b91c1c]">
                  {imgError}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label htmlFor="about-img-url" className={labelClass}>
                Or Paste Image URL / Path
              </label>
              <input
                id="about-img-url"
                maxLength={LIMITS.profile.aboutImage}
                value={hasUploadedImg ? '' : form.aboutImage}
                placeholder={hasUploadedImg ? 'Using uploaded file (paste URL to replace)' : 'https://... or /src/assets/images/...'}
                onChange={(e) => {
                  setImgInfo('');
                  setImgError('');
                  setForm({ ...form, aboutImage: e.target.value });
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="about-img-preset" className={labelClass}>
                Or Choose Bundled Image
              </label>
              <select
                id="about-img-preset"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    setImgInfo('');
                    setImgError('');
                    setForm({ ...form, aboutImage: e.target.value });
                  }
                }}
                className={inputClass}
              >
                <option value="">Select preset...</option>
                {BUNDLED_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.path} value={preset.path}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="about-img-alt" className={labelClass}>
            Portrait Alt Text (optional)
          </label>
          <input
            id="about-img-alt"
            maxLength={LIMITS.profile.aboutImageAlt}
            value={form.aboutImageAlt}
            placeholder={form.heroImageAlt || 'Describe your About page photo'}
            onChange={(e) => setForm({ ...form, aboutImageAlt: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {/* Proof Metrics */}
      <div className="pt-6 border-t border-hairline space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-ink">
              Stats Row ({form.proofMetrics.length}/{LIMITS.profile.proofMetricsMax})
            </h3>
            <p className="text-[12px] text-ink-subtle">
              Shared between the About intro and Home hero proof metrics.
            </p>
          </div>
          {form.proofMetrics.length < LIMITS.profile.proofMetricsMax && (
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  proofMetrics: [...form.proofMetrics, { value: '', label: '' }],
                })
              }
              className="inline-flex items-center gap-1 text-[12px] font-medium text-cobalt hover:text-cobalt-hover cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Stat</span>
            </button>
          )}
        </div>
        <div className="space-y-2.5">
          {form.proofMetrics.map((metric, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-3 items-center">
              <input
                aria-label={`Stat ${idx + 1} value`}
                placeholder="6"
                maxLength={LIMITS.profile.metricValue}
                value={metric.value}
                onChange={(e) => {
                  const next = [...form.proofMetrics];
                  next[idx] = { ...metric, value: e.target.value };
                  setForm({ ...form, proofMetrics: next });
                }}
                className={`${inputClass} col-span-4 tabular-nums`}
              />
              <input
                aria-label={`Stat ${idx + 1} label`}
                placeholder="Unity & interactive builds"
                maxLength={LIMITS.profile.metricLabel}
                value={metric.label}
                onChange={(e) => {
                  const next = [...form.proofMetrics];
                  next[idx] = { ...metric, label: e.target.value };
                  setForm({ ...form, proofMetrics: next });
                }}
                className={`${inputClass} col-span-7`}
              />
              <button
                type="button"
                aria-label={`Remove stat ${idx + 1}`}
                onClick={() =>
                  setForm({
                    ...form,
                    proofMetrics: form.proofMetrics.filter((_, i) => i !== idx),
                  })
                }
                className="col-span-1 h-9 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
        <p className="text-[13px] text-ink-muted">{status}</p>
        <button
          type="submit"
          disabled={saving || uploadingImg}
          className="px-5 py-2.5 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Intro & Bio'}
        </button>
      </div>
    </form>
  );
}

interface AboutSectionHeaderFormProps {
  idPrefix: string;
  sectionLabel: string;
  title: string;
  subtitle: string;
  onSave: (title: string, subtitle: string) => Promise<void>;
}

export function AboutSectionHeaderForm({
  idPrefix,
  sectionLabel,
  title: initialTitle,
  subtitle: initialSubtitle,
  onSave,
}: AboutSectionHeaderFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [subtitle, setSubtitle] = useState(initialSubtitle);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus('');
    try {
      await onSave(title, subtitle);
      setStatus(`${sectionLabel} heading saved.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Failed to save heading.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 rounded-xl border border-hairline bg-canvas space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4">
          <label htmlFor={`${idPrefix}-title`} className={labelClass}>
            Section Heading
          </label>
          <input
            id={`${idPrefix}-title`}
            required
            maxLength={LIMITS.profile.sectionTitle}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-6">
          <label htmlFor={`${idPrefix}-subtitle`} className={labelClass}>
            Section Subtitle
          </label>
          <input
            id={`${idPrefix}-subtitle`}
            maxLength={LIMITS.profile.sectionSubtitle}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full md:w-auto px-4 py-2 text-[13px] font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-cobalt hover:text-cobalt disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Saving...' : 'Save Text'}
          </button>
        </div>
      </div>
      {status && <p className="text-[12px] text-ink-muted">{status}</p>}
    </form>
  );
}
