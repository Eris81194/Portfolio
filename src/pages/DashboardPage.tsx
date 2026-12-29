import { useEffect, useState } from 'react';
import {
  Archive,
  Award,
  BookOpen,
  Box,
  Briefcase,
  Check,
  Database,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AboutIntroEditorForm,
  AboutSectionHeaderForm,
  CapabilityEditorForm,
  CertificateEditorForm,
  ExperienceEditorForm,
  Model3DEditorForm,
  ProfileEditorForm,
  ProjectEditorForm,
  PublicationEditorForm,
} from '../components/DashboardForms';
import { ProjectContextTag } from '../components/ProjectContextTag';
import {
  usePortfolio,
  type ManagedCapability,
  type ManagedCertificate,
  type ManagedExperience,
  type ManagedModel3D,
  type ManagedProject,
  type ManagedPublication,
} from '../context/PortfolioContext';
import { resolveAssetUrl } from '../lib/assetUrl';

type DashboardTab = 'profile' | 'projects' | 'models3d' | 'publications' | 'about' | 'inbox';
type AboutSubTab = 'intro' | 'capabilities' | 'experience' | 'certificates';

const TABS: Array<{ id: DashboardTab; label: string; icon: typeof User }> = [
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'models3d', label: '3D Models', icon: Box },
  { id: 'publications', label: 'Publications', icon: BookOpen },
  { id: 'about', label: 'About Page', icon: Briefcase },
  { id: 'profile', label: 'Profile & Hero', icon: User },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
];

const ABOUT_SUBTABS: Array<{ id: AboutSubTab; label: string }> = [
  { id: 'intro', label: 'Intro & Bio' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'experience', label: 'Experience' },
  { id: 'certificates', label: 'Certificates' },
];

export function DashboardPage() {
  const {
    profile,
    projectCategories,
    projects,
    models3d,
    publications,
    capabilities,
    experience,
    certificates,
    inquiries,
    isSeeded,
    authReady,
    user,
    isAdmin,
    signIn,
    signOut,
    seedStarterContent,
    saveProfile,
    addProjectCategory,
    upsertProject,
    toggleProjectFeatured,
    deleteProject,
    upsertModel3D,
    deleteModel3D,
    upsertPublication,
    deletePublication,
    upsertCapability,
    deleteCapability,
    upsertExperience,
    deleteExperience,
    upsertCertificate,
    deleteCertificate,
    loadInquiries,
    updateInquiryStatus,
    deleteInquiry,
  } = usePortfolio();

  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<DashboardTab>(() => {
    const requested = searchParams.get('tab');
    if (requested && TABS.some((t) => t.id === requested)) {
      return requested as DashboardTab;
    }
    return 'projects';
  });
  const [aboutSubTab, setAboutSubTab] = useState<AboutSubTab>(() => {
    const requested = searchParams.get('section');
    if (requested && ABOUT_SUBTABS.some((s) => s.id === requested)) {
      return requested as AboutSubTab;
    }
    return 'intro';
  });
  const [authError, setAuthError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [editingProject, setEditingProject] = useState<{ item: ManagedProject; isNew: boolean } | null>(null);
  const [editingModel3D, setEditingModel3D] = useState<{ item: ManagedModel3D; isNew: boolean } | null>(null);
  const [editingPub, setEditingPub] = useState<{ item: ManagedPublication; isNew: boolean } | null>(null);
  const [editingCert, setEditingCert] = useState<{ item: ManagedCertificate; isNew: boolean } | null>(null);
  const [editingCap, setEditingCap] = useState<{ item: ManagedCapability; isNew: boolean } | null>(null);
  const [editingExp, setEditingExp] = useState<{ item: ManagedExperience; isNew: boolean } | null>(null);
  const [inboxFilter, setInboxFilter] = useState<'all' | 'new' | 'read' | 'archived'>('all');
  const [highlightError, setHighlightError] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && isAdmin && activeTab === 'inbox') {
      loadInquiries().catch((err) => console.error(err));
    }
  }, [authReady, isAdmin, activeTab, loadInquiries]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signIn();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in was cancelled.');
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterContent();
    } finally {
      setSeeding(false);
    }
  };

  // Auth loading state
  if (!authReady) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 py-24">
        <div className="h-40 rounded-2xl border border-hairline bg-surface animate-pulse" />
      </div>
    );
  }

  // Signed-out gate — minimal prompt without exposing owner details
  if (!user) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 py-24 md:py-32">
        <div className="max-w-sm mx-auto p-8 rounded-2xl border border-hairline bg-surface space-y-6 text-center">
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Sign in
            </h1>
            <p className="text-[14px] leading-[1.6] text-ink-muted">
              This area is private.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignIn}
            className="w-full py-2.5 px-5 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover transition-colors cursor-pointer"
          >
            Continue with Google
          </button>

          {authError && (
            <p role="alert" className="text-[13px] text-[#b91c1c]">
              {authError}
            </p>
          )}

          <Link
            to="/"
            className="inline-block text-[13px] text-ink-subtle hover:text-ink transition-colors"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  // Authenticated non-admin — hide dashboard completely
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 py-24 md:py-32">
        <div className="max-w-sm mx-auto p-8 rounded-2xl border border-hairline bg-surface space-y-5 text-center">
          <h1 className="font-display text-2xl font-semibold text-ink">
            Access restricted
          </h1>
          <p className="text-[14px] leading-[1.6] text-ink-muted">
            Your account does not have permission to view this page.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={signOut}
              className="px-4 py-2 text-sm font-medium text-white bg-ink rounded-lg hover:bg-cobalt transition-colors cursor-pointer"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="px-4 py-2 text-sm font-medium text-ink border border-hairline rounded-lg hover:border-hairline-strong transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(normalizedQuery) ||
      p.category.toLowerCase().includes(normalizedQuery) ||
      p.context.toLowerCase().includes(normalizedQuery)
  );
  const filteredModels3D = models3d.filter(
    (m) =>
      m.title.toLowerCase().includes(normalizedQuery) ||
      m.tools.toLowerCase().includes(normalizedQuery) ||
      m.sourceType.toLowerCase().includes(normalizedQuery)
  );
  const filteredPubs = publications.filter(
    (p) =>
      p.title.toLowerCase().includes(normalizedQuery) ||
      p.venueShort.toLowerCase().includes(normalizedQuery) ||
      p.authors.toLowerCase().includes(normalizedQuery)
  );
  const filteredCertificates = certificates.filter(
    (c) =>
      c.title.toLowerCase().includes(normalizedQuery) ||
      c.issuer.toLowerCase().includes(normalizedQuery) ||
      c.year.toLowerCase().includes(normalizedQuery)
  );
  const filteredInquiries = inquiries.filter(
    (inq) => inboxFilter === 'all' || inq.status === inboxFilter
  );
  const unreadCount = inquiries.filter((i) => i.status === 'new').length;

  const newCertificateTemplate = (): ManagedCertificate => ({
    id: '',
    title: '',
    issuer: '',
    year: String(new Date().getFullYear()),
    credentialId: '',
    credentialUrl: '',
    note: '',
    imageSrc: '',
    order: certificates.length,
  });

  const newModel3DTemplate = (): ManagedModel3D => ({
    id: '',
    title: '',
    subtitle: '',
    description: '',
    tools: '',
    year: String(new Date().getFullYear()),
    sourceType: 'glb-url',
    modelUrl: '',
    thumbnailSrc: '',
    defaultFinish: 'matte',
    linkedProjectId: '',
    order: models3d.length,
  });

  const newProjectTemplate = (): ManagedProject => ({
    id: '',
    title: '',
    context: '',
    category: 'Unity',
    year: String(new Date().getFullYear()),
    timeline: '',
    role: '',
    stack: [],
    summary: '',
    featured: false,
    visualType: 'photo',
    imageSrc: '',
    imageAlt: '',
    outcomeMetric: '',
    outcomeContext: '',
    overview: '',
    technicalDetails: '',
    approach: '',
    result: '',
    repoUrl: '',
    order: projects.length,
  });

  const newPublicationTemplate = (): ManagedPublication => ({
    id: '',
    title: '',
    authors: 'M. Hsieh',
    venue: '',
    venueShort: 'Lab Demo',
    type: 'Poster & Demo',
    year: String(new Date().getFullYear()),
    award: '',
    abstract: '',
    keyTakeaway: '',
    doi: '',
    bibtex: '',
    order: publications.length,
  });

  return (
    <div className="w-full py-10 md:py-12">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 space-y-8">
        {/* Top bar breadcrumb & actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-hairline">
          <div>
            <p className="text-[12px] text-ink-subtle tabular-nums">
              Dashboard / <span className="capitalize text-ink">{activeTab}</span>
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-ink mt-1">
              Portfolio Editor
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/work"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-ink border border-hairline rounded-lg hover:border-hairline-strong transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-ink-muted border border-hairline rounded-lg hover:text-ink hover:border-hairline-strong transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* One-click seed banner if cloud database is empty */}
        {!isSeeded && (
          <div className="p-5 rounded-xl border border-cobalt/30 bg-cobalt/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-cobalt mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-[14px] font-semibold text-ink">
                  Database is currently empty
                </p>
                <p className="text-[13px] text-ink-muted">
                  Your site is showing the starter content. Save it to Firestore once to edit every
                  project, paper, and profile field persistently.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="px-4 py-2 text-[13px] font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {seeding ? 'Saving...' : 'Initialize Database'}
            </button>
          </div>
        )}

        {/* Sidebar + Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setEditingProject(null);
                    setEditingModel3D(null);
                    setEditingPub(null);
                    setSearchQuery('');
                  }}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-[14px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-surface border border-hairline text-ink'
                      : 'text-ink-muted hover:text-ink hover:bg-surface-muted border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'inbox' && unreadCount > 0 && (
                    <span className="text-[12px] font-semibold text-cobalt tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
            <p className="hidden lg:block px-3.5 pt-6 text-[12px] text-ink-subtle truncate">
              {user.email}
            </p>
          </aside>

          {/* Main Content Panel */}
          <div className="lg:col-span-9 p-6 md:p-8 rounded-2xl border border-hairline bg-surface">
            {/* PROJECTS TAB */}
            {activeTab === 'projects' &&
              (editingProject ? (
                <ProjectEditorForm
                  initial={editingProject.item}
                  isNew={editingProject.isNew}
                  categories={projectCategories}
                  onAddCategory={addProjectCategory}
                  onCancel={() => setEditingProject(null)}
                  onSave={upsertProject}
                />
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-sm">
                      <Search
                        className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search projects..."
                        className="w-full pl-9 pr-3 py-2 text-[13px] bg-canvas border border-hairline rounded-lg focus:outline-none focus:border-cobalt"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({ item: newProjectTemplate(), isNew: true })
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>New Project</span>
                    </button>
                  </div>

                  {highlightError && (
                    <p role="alert" className="text-[13px] font-medium text-[#b91c1c]">
                      {highlightError}
                    </p>
                  )}

                  <div className="divide-y divide-hairline border-t border-b border-hairline">
                    {filteredProjects.map((project) => {
                      const isHighlighted = Boolean(project.featured);
                      const isBusy = togglingId === project.id;
                      return (
                        <div
                          key={project.id}
                          className="py-3.5 flex items-center justify-between gap-4 hover:bg-canvas/60 px-2 -mx-2 rounded-lg transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-16 aspect-[16/10] shrink-0 overflow-hidden rounded-md border border-hairline bg-surface-muted flex items-center justify-center">
                              {project.imageSrc ? (
                                <img
                                  src={resolveAssetUrl(project.imageSrc)}
                                  alt={project.imageAlt || project.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ImageIcon className="w-4 h-4 text-ink-subtle" aria-hidden="true" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-display text-[15px] font-semibold text-ink truncate">
                                {project.title}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-subtle tabular-nums">
                                <span>{project.category} · {project.year}</span>
                                <ProjectContextTag context={project.context} compact />
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isHighlighted}
                              aria-label={`Show ${project.title} in Selected Highlights`}
                              title={
                                isHighlighted
                                  ? 'Shown in Selected Highlights (click to remove)'
                                  : 'Hidden from Selected Highlights (click to show)'
                              }
                              disabled={isBusy}
                              onClick={async () => {
                                setHighlightError('');
                                setTogglingId(project.id);
                                try {
                                  await toggleProjectFeatured(project.id, !isHighlighted);
                                } catch (err) {
                                  setHighlightError(
                                    err instanceof Error
                                      ? err.message
                                      : 'Could not update highlight status. Make sure the database is initialized.'
                                  );
                                } finally {
                                  setTogglingId(null);
                                }
                              }}
                              className="inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 rounded-full"
                            >
                              <span
                                className={`hidden sm:inline text-[11px] font-medium whitespace-nowrap transition-colors ${
                                  isHighlighted ? 'text-cobalt' : 'text-ink-subtle'
                                }`}
                              >
                                Highlight
                              </span>
                              <span
                                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                                  isHighlighted
                                    ? 'bg-cobalt border-cobalt'
                                    : 'bg-surface-muted border-hairline-strong'
                                }`}
                              >
                                <span
                                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                    isHighlighted ? 'translate-x-[18px]' : 'translate-x-[2px]'
                                  }`}
                                />
                              </span>
                            </button>

                            <div className="flex items-center gap-1">
                              <Link
                                to={`/work/${project.id}`}
                                aria-label={`View ${project.title}`}
                                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-ink hover:bg-surface-muted transition-colors"
                              >
                                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setEditingProject({ item: project, isNew: false })}
                                aria-label={`Edit ${project.title}`}
                                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-cobalt hover:bg-cobalt/10 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProject(project.id)}
                                aria-label={`Delete ${project.title}`}
                                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {filteredProjects.length === 0 && (
                      <p className="py-10 text-center text-[14px] text-ink-subtle">
                        No projects match your search.
                      </p>
                    )}
                  </div>
                </div>
              ))}

            {/* 3D MODELS TAB */}
            {activeTab === 'models3d' &&
              (editingModel3D ? (
                <Model3DEditorForm
                  initial={editingModel3D.item}
                  isNew={editingModel3D.isNew}
                  projects={projects}
                  onCancel={() => setEditingModel3D(null)}
                  onSave={upsertModel3D}
                />
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-sm">
                      <Search
                        className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search 3D models..."
                        className="w-full pl-9 pr-3 py-2 text-[13px] bg-canvas border border-hairline rounded-lg focus:outline-none focus:border-cobalt"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingModel3D({ item: newModel3DTemplate(), isNew: true })
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>New 3D Model</span>
                    </button>
                  </div>

                  <div className="divide-y divide-hairline border-t border-b border-hairline">
                    {filteredModels3D.map((model) => (
                      <div
                        key={model.id}
                        className="py-3.5 flex items-center justify-between gap-4 hover:bg-canvas/60 px-2 -mx-2 rounded-lg transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-16 aspect-[16/10] shrink-0 overflow-hidden rounded-md border border-hairline bg-surface-muted flex items-center justify-center">
                            {model.thumbnailSrc ? (
                              <img
                                src={resolveAssetUrl(model.thumbnailSrc)}
                                alt={model.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Box className="w-4 h-4 text-ink-subtle" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-[15px] font-semibold text-ink truncate">
                              {model.title}
                            </p>
                            <p className="text-[12px] text-ink-subtle tabular-nums truncate">
                              {model.year} ·{' '}
                              {model.sourceType === 'optical-rig'
                                ? 'Interactive Rig'
                                : model.sourceType === 'glb-url'
                                  ? 'GLB/GLTF Model'
                                  : 'Render Preview'}
                              {model.tools ? ` · ${model.tools}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <Link
                            to="/work"
                            aria-label={`View ${model.title} on Projects page`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-ink hover:bg-surface-muted transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setEditingModel3D({ item: model, isNew: false })}
                            aria-label={`Edit ${model.title}`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-cobalt hover:bg-cobalt/10 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteModel3D(model.id)}
                            aria-label={`Delete ${model.title}`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {filteredModels3D.length === 0 && (
                      <p className="py-10 text-center text-[14px] text-ink-subtle">
                        No 3D models yet. Add your first .glb/.gltf model or render preview above.
                      </p>
                    )}
                  </div>
                </div>
              ))}

            {/* PUBLICATIONS TAB */}
            {activeTab === 'publications' &&
              (editingPub ? (
                <PublicationEditorForm
                  initial={editingPub.item}
                  isNew={editingPub.isNew}
                  onCancel={() => setEditingPub(null)}
                  onSave={upsertPublication}
                />
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-sm">
                      <Search
                        className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search papers..."
                        className="w-full pl-9 pr-3 py-2 text-[13px] bg-canvas border border-hairline rounded-lg focus:outline-none focus:border-cobalt"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingPub({ item: newPublicationTemplate(), isNew: true })
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>New Publication</span>
                    </button>
                  </div>

                  <div className="divide-y divide-hairline border-t border-b border-hairline">
                    {filteredPubs.map((pub) => (
                      <div
                        key={pub.id}
                        className="py-4 flex items-start justify-between gap-4 hover:bg-canvas/60 px-2 -mx-2 rounded-lg transition-colors"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-display text-[15px] font-semibold text-ink leading-snug">
                            {pub.title}
                          </p>
                          <p className="text-[12px] text-ink-subtle tabular-nums">
                            {pub.year} · {pub.type} · {pub.venueShort} · {pub.authors}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingPub({ item: pub, isNew: false })}
                            aria-label={`Edit ${pub.title}`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-cobalt hover:bg-cobalt/10 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePublication(pub.id)}
                            aria-label={`Delete ${pub.title}`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {filteredPubs.length === 0 && (
                      <p className="py-10 text-center text-[14px] text-ink-subtle">
                        No publications match your search.
                      </p>
                    )}
                  </div>
                </div>
              ))}

            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <ProfileEditorForm
                key={profile.name + profile.headline}
                initial={profile}
                onSave={saveProfile}
              />
            )}

            {/* ABOUT PAGE TAB */}
            {activeTab === 'about' && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-hairline">
                  <div
                    role="tablist"
                    aria-label="About page sections"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-canvas border border-hairline rounded-lg"
                  >
                    {ABOUT_SUBTABS.map((sub) => {
                      const isActive = aboutSubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setAboutSubTab(sub.id)}
                          className={`px-3.5 py-1.5 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                              : 'text-ink-muted hover:text-ink'
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>

                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-cobalt hover:text-cobalt-hover transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>View About Page</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {/* Sub-tab 1: Intro & Bio */}
                {aboutSubTab === 'intro' && (
                  <AboutIntroEditorForm
                    key={profile.aboutTitle + profile.bioLead + profile.aboutImage}
                    initial={profile}
                    onSave={saveProfile}
                  />
                )}

                {/* Sub-tab 2: Capabilities */}
                {aboutSubTab === 'capabilities' && (
                  <div className="space-y-6">
                    <AboutSectionHeaderForm
                      key={profile.capabilitiesTitle + profile.capabilitiesSubtitle}
                      idPrefix="about-cap-header"
                      sectionLabel="Capabilities"
                      title={profile.capabilitiesTitle}
                      subtitle={profile.capabilitiesSubtitle}
                      onSave={(capabilitiesTitle, capabilitiesSubtitle) =>
                        saveProfile({ ...profile, capabilitiesTitle, capabilitiesSubtitle })
                      }
                    />

                    <div className="flex items-center justify-between gap-4">
                      <h2 className="font-display text-lg font-semibold text-ink">
                        Capability Items ({capabilities.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCap({
                            item: {
                              id: '',
                              index: `0${capabilities.length + 1}`,
                              title: '',
                              description: '',
                              tools: '',
                              order: capabilities.length,
                            },
                            isNew: true,
                          })
                        }
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-cobalt hover:text-cobalt-hover cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>Add Capability</span>
                      </button>
                    </div>

                    {editingCap && (
                      <CapabilityEditorForm
                        initial={editingCap.item}
                        isNew={editingCap.isNew}
                        onCancel={() => setEditingCap(null)}
                        onSave={upsertCapability}
                      />
                    )}

                    <div className="divide-y divide-hairline border-t border-b border-hairline">
                      {capabilities.map((cap) => (
                        <div key={cap.id} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="font-display text-[15px] font-semibold text-ink truncate">
                              {cap.index}. {cap.title}
                            </p>
                            <p className="text-[12px] text-ink-subtle truncate">{cap.tools}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingCap({ item: cap, isNew: false })}
                              aria-label={`Edit ${cap.title}`}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-cobalt hover:bg-cobalt/10 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCapability(cap.id)}
                              aria-label={`Delete ${cap.title}`}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {capabilities.length === 0 && (
                        <p className="py-8 text-center text-[14px] text-ink-subtle">
                          No capabilities yet. Click Add Capability to get started.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Sub-tab 3: Experience */}
                {aboutSubTab === 'experience' && (
                  <div className="space-y-6">
                    <AboutSectionHeaderForm
                      key={profile.experienceTitle + profile.experienceSubtitle}
                      idPrefix="about-exp-header"
                      sectionLabel="Experience"
                      title={profile.experienceTitle}
                      subtitle={profile.experienceSubtitle}
                      onSave={(experienceTitle, experienceSubtitle) =>
                        saveProfile({ ...profile, experienceTitle, experienceSubtitle })
                      }
                    />

                    <div className="flex items-center justify-between gap-4">
                      <h2 className="font-display text-lg font-semibold text-ink">
                        Experience Entries ({experience.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingExp({
                            item: {
                              id: '',
                              period: '',
                              role: '',
                              organization: '',
                              location: 'Taipei',
                              note: '',
                              order: experience.length,
                            },
                            isNew: true,
                          })
                        }
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-cobalt hover:text-cobalt-hover cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>Add Role</span>
                      </button>
                    </div>

                    {editingExp && (
                      <ExperienceEditorForm
                        initial={editingExp.item}
                        isNew={editingExp.isNew}
                        onCancel={() => setEditingExp(null)}
                        onSave={upsertExperience}
                      />
                    )}

                    <div className="divide-y divide-hairline border-t border-b border-hairline">
                      {experience.map((exp) => (
                        <div key={exp.id} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="font-display text-[15px] font-semibold text-ink truncate">
                              {exp.role}
                            </p>
                            <p className="text-[12px] text-ink-subtle tabular-nums truncate">
                              {exp.period} · {exp.organization} · {exp.location}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingExp({ item: exp, isNew: false })}
                              aria-label={`Edit ${exp.role}`}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-cobalt hover:bg-cobalt/10 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteExperience(exp.id)}
                              aria-label={`Delete ${exp.role}`}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {experience.length === 0 && (
                        <p className="py-8 text-center text-[14px] text-ink-subtle">
                          No experience entries yet. Click Add Role to get started.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Sub-tab 4: Certificates */}
                {aboutSubTab === 'certificates' && (
                  editingCert ? (
                    <CertificateEditorForm
                      initial={editingCert.item}
                      isNew={editingCert.isNew}
                      onCancel={() => setEditingCert(null)}
                      onSave={upsertCertificate}
                    />
                  ) : (
                    <div className="space-y-6">
                      <AboutSectionHeaderForm
                        key={profile.certificatesTitle + profile.certificatesSubtitle}
                        idPrefix="about-cert-header"
                        sectionLabel="Certificates"
                        title={profile.certificatesTitle}
                        subtitle={profile.certificatesSubtitle}
                        onSave={(certificatesTitle, certificatesSubtitle) =>
                          saveProfile({ ...profile, certificatesTitle, certificatesSubtitle })
                        }
                      />

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="relative flex-1 max-w-sm">
                          <Search
                            className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search certificates..."
                            aria-label="Search certificates"
                            className="w-full pl-9 pr-3.5 py-2 text-[14px] text-ink bg-canvas border border-hairline rounded-lg focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCert({ item: newCertificateTemplate(), isNew: true })
                          }
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>Add Certificate</span>
                        </button>
                      </div>

                      <div className="divide-y divide-hairline border-t border-b border-hairline">
                        {filteredCertificates.map((cert) => (
                          <div
                            key={cert.id}
                            className="py-4 flex items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-16 aspect-[16/10] shrink-0 overflow-hidden rounded-md border border-hairline bg-surface-muted flex items-center justify-center">
                                {cert.imageSrc ? (
                                  <img
                                    src={resolveAssetUrl(cert.imageSrc)}
                                    alt={cert.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Award className="w-4 h-4 text-ink-subtle" aria-hidden="true" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-display text-[15px] font-semibold text-ink truncate">
                                  {cert.title}
                                </p>
                                <p className="text-[12px] text-ink-subtle tabular-nums truncate">
                                  {cert.issuer} · {cert.year}
                                  {cert.credentialId ? ` · ID: ${cert.credentialId}` : ''}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setEditingCert({ item: cert, isNew: false })}
                                aria-label={`Edit ${cert.title}`}
                                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-cobalt hover:bg-cobalt/10 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteCertificate(cert.id)}
                                aria-label={`Delete ${cert.title}`}
                                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        ))}

                        {filteredCertificates.length === 0 && (
                          <p className="py-10 text-center text-[14px] text-ink-subtle">
                            {searchQuery.trim()
                              ? 'No matching certificates.'
                              : 'No certificates yet. Click Add Certificate to display credentials on your About page.'}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            {/* INBOX TAB */}
            {activeTab === 'inbox' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div
                    role="tablist"
                    aria-label="Filter inquiries"
                    className="inline-flex items-center gap-1 p-1 bg-canvas border border-hairline rounded-lg"
                  >
                    {(['all', 'new', 'read', 'archived'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        role="tab"
                        aria-selected={inboxFilter === status}
                        onClick={() => setInboxFilter(status)}
                        className={`px-3 py-1 text-[12px] font-medium capitalize rounded-md transition-colors cursor-pointer ${
                          inboxFilter === status
                            ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => loadInquiries()}
                    className="text-[13px] font-medium text-cobalt hover:text-cobalt-hover cursor-pointer"
                  >
                    Refresh Inbox
                  </button>
                </div>

                <div className="divide-y divide-hairline border-t border-b border-hairline">
                  {filteredInquiries.map((inq) => (
                    <article key={inq.id} className="py-5 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <p className="font-display text-[15px] font-semibold text-ink">
                            {inq.name} · <span className="font-normal text-ink-muted">{inq.email}</span>
                          </p>
                          <p className="text-[12px] text-ink-subtle tabular-nums">
                            {inq.topic} · {new Date(inq.createdAtMs).toLocaleDateString()} ·{' '}
                            <span className="capitalize font-medium text-ink">{inq.status}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {inq.status === 'new' && (
                            <button
                              type="button"
                              onClick={() => updateInquiryStatus(inq.id, 'read')}
                              title="Mark read"
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-ink border border-hairline rounded-md hover:border-cobalt hover:text-cobalt cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Read</span>
                            </button>
                          )}
                          {inq.status !== 'archived' && (
                            <button
                              type="button"
                              onClick={() => updateInquiryStatus(inq.id, 'archived')}
                              title="Archive"
                              className="w-8 h-8 inline-flex items-center justify-center rounded-md text-ink-subtle hover:text-ink hover:bg-surface-muted cursor-pointer"
                            >
                              <Archive className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteInquiry(inq.id)}
                            title="Delete"
                            className="w-8 h-8 inline-flex items-center justify-center rounded-md text-ink-subtle hover:text-[#b91c1c] hover:bg-[#fef2f2] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[14px] leading-[1.65] text-ink/90 whitespace-pre-line">
                        {inq.message}
                      </p>
                    </article>
                  ))}

                  {filteredInquiries.length === 0 && (
                    <p className="py-12 text-center text-[14px] text-ink-subtle">
                      No messages in this view yet. Inquiries submitted through the Contact drawer
                      appear here privately.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
