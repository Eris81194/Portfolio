import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as fbSignOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CAPABILITIES as DEFAULT_CAPABILITIES,
  EXPERIENCE as DEFAULT_EXPERIENCE,
  PROFILE as DEFAULT_PROFILE,
  PROJECTS as DEFAULT_PROJECTS,
  PUBLICATIONS as DEFAULT_PUBLICATIONS,
  type CapabilityItem,
  type ExperienceItem,
  type ProjectItem,
  type PublicationItem,
} from '../data/portfolio';
import {
  OWNER_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  cleanCategoryLabel,
  categoryExists,
  mergeProjectCategories,
} from '../lib/projectCategories';
import { LIMITS, clip, normalizeProjectImageSrc, slugifyId } from '../lib/validation';

export interface SiteProfileData {
  name: string;
  roleLine: string;
  email: string;
  headline: string;
  lead: string;
  bioLead: string;
  bioBody: string;
  heroImage: string;
  heroImageAlt: string;
  proofMetrics: Array<{ value: string; label: string }>;
  socials: Array<{ label: string; href: string }>;
  aboutTitle: string;
  aboutImage: string;
  aboutImageAlt: string;
  capabilitiesTitle: string;
  capabilitiesSubtitle: string;
  experienceTitle: string;
  experienceSubtitle: string;
  certificatesTitle: string;
  certificatesSubtitle: string;
  projectCategories: string[];
}

export interface ManagedProject extends ProjectItem {
  order: number;
  ownerId?: string;
}

export type Model3DSourceType = 'optical-rig' | 'glb-url' | 'image-only';

export interface ManagedModel3D {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tools: string;
  year: string;
  sourceType: Model3DSourceType;
  modelUrl: string;
  thumbnailSrc: string;
  defaultFinish: 'matte' | 'titanium' | 'wireframe';
  linkedProjectId: string;
  order: number;
  ownerId?: string;
}

export interface ManagedPublication extends PublicationItem {
  order: number;
  ownerId?: string;
}

export interface ManagedCapability extends CapabilityItem {
  id: string;
  order: number;
  ownerId?: string;
}

export interface ManagedExperience extends ExperienceItem {
  id: string;
  order: number;
  ownerId?: string;
}

export interface ManagedCertificate {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialId: string;
  credentialUrl: string;
  note: string;
  imageSrc: string;
  order: number;
  ownerId?: string;
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  createdAtMs: number;
}

const DEFAULT_PROFILE_DATA: SiteProfileData = {
  name: DEFAULT_PROFILE.name,
  roleLine: DEFAULT_PROFILE.roleLine,
  email: DEFAULT_PROFILE.email,
  headline: DEFAULT_PROFILE.headline,
  lead: DEFAULT_PROFILE.lead,
  bioLead: DEFAULT_PROFILE.bioLead,
  bioBody: DEFAULT_PROFILE.bioBody,
  heroImage: DEFAULT_PROFILE.heroImage,
  heroImageAlt: DEFAULT_PROFILE.heroImageAlt,
  proofMetrics: DEFAULT_PROFILE.proofMetrics,
  socials: DEFAULT_PROFILE.socials,
  aboutTitle: 'About & Lab Focus',
  aboutImage: '',
  aboutImageAlt: '',
  capabilitiesTitle: 'Capabilities',
  capabilitiesSubtitle:
    'Tools and workflows across real-time 3D engineering, technical art, and empirical HCI prototyping.',
  experienceTitle: 'Experience',
  experienceSubtitle:
    'University lab research, technical art internships, and teaching assistant roles.',
  certificatesTitle: 'Certificates',
  certificatesSubtitle:
    'Certifications, technical coursework credentials, and lab training records.',
  projectCategories: [],
};

const INITIAL_PROJECTS: ManagedProject[] = DEFAULT_PROJECTS.map((p, idx) => ({
  ...p,
  order: idx,
}));

const INITIAL_PUBLICATIONS: ManagedPublication[] = DEFAULT_PUBLICATIONS.map((p, idx) => ({
  ...p,
  order: idx,
}));

const INITIAL_CAPABILITIES: ManagedCapability[] = DEFAULT_CAPABILITIES.map((c, idx) => ({
  ...c,
  id: slugifyId(c.title, `cap-${idx}`),
  order: idx,
}));

const INITIAL_EXPERIENCE: ManagedExperience[] = DEFAULT_EXPERIENCE.map((e, idx) => ({
  ...e,
  id: slugifyId(`${e.period}-${e.organization}`, `exp-${idx}`),
  order: idx,
}));

const INITIAL_MODELS_3D: ManagedModel3D[] = [
  {
    id: 'lumina-optical-rig',
    title: 'Lumina Optical Proximity Rig',
    subtitle: 'Composite procedural 3D model · Drag to orbit · Press H to toggle controls',
    description:
      'Multi-part assembly featuring a beveled aluminum plinth, procedural PCB traces, titanium emitter bezel, eight photodiode pods, refractive crystal prism, and laser-cut acrylic cover plate built in real time with Three.js.',
    tools: 'Three.js, Procedural PBR, WebGL2',
    year: '2026',
    sourceType: 'optical-rig',
    modelUrl: '',
    thumbnailSrc: '/src/assets/images/lab_publication_sensor_1798381155984.jpg',
    defaultFinish: 'matte',
    linkedProjectId: 'project-lumina',
    order: 0,
  },
];

interface PortfolioContextValue {
  profile: SiteProfileData;
  projectCategories: string[];
  projects: ManagedProject[];
  models3d: ManagedModel3D[];
  publications: ManagedPublication[];
  capabilities: ManagedCapability[];
  experience: ManagedExperience[];
  certificates: ManagedCertificate[];
  inquiries: InquiryItem[];
  loading: boolean;
  isSeeded: boolean;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  loadInquiries: () => Promise<void>;
  seedStarterContent: () => Promise<void>;
  saveProfile: (next: SiteProfileData) => Promise<void>;
  addProjectCategory: (name: string) => Promise<string>;
  upsertProject: (project: ManagedProject, isNew: boolean) => Promise<void>;
  toggleProjectFeatured: (id: string, featured: boolean) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  upsertModel3D: (model: ManagedModel3D, isNew: boolean) => Promise<void>;
  deleteModel3D: (id: string) => Promise<void>;
  upsertPublication: (pub: ManagedPublication, isNew: boolean) => Promise<void>;
  deletePublication: (id: string) => Promise<void>;
  upsertCapability: (cap: ManagedCapability, isNew: boolean) => Promise<void>;
  deleteCapability: (id: string) => Promise<void>;
  upsertExperience: (exp: ManagedExperience, isNew: boolean) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;
  upsertCertificate: (cert: ManagedCertificate, isNew: boolean) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;
  submitInquiry: (input: { name: string; email: string; topic: string; message: string }) => Promise<void>;
  updateInquiryStatus: (id: string, status: InquiryItem['status']) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<SiteProfileData>(DEFAULT_PROFILE_DATA);
  const [projects, setProjects] = useState<ManagedProject[]>(INITIAL_PROJECTS);
  const [models3d, setModels3d] = useState<ManagedModel3D[]>(INITIAL_MODELS_3D);
  const [publications, setPublications] = useState<ManagedPublication[]>(INITIAL_PUBLICATIONS);
  const [capabilities, setCapabilities] = useState<ManagedCapability[]>(INITIAL_CAPABILITIES);
  const [experience, setExperience] = useState<ManagedExperience[]>(INITIAL_EXPERIENCE);
  const [certificates, setCertificates] = useState<ManagedCertificate[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSeeded, setIsSeeded] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminDocExists, setAdminDocExists] = useState(false);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === OWNER_ADMIN_EMAIL || adminDocExists;
  }, [user, adminDocExists]);

  // Monitor Auth state and optional /admins/{uid} doc
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified && nextUser.email !== OWNER_ADMIN_EMAIL) {
        try {
          const snap = await getDoc(doc(db, 'admins', nextUser.uid));
          setAdminDocExists(snap.exists());
        } catch {
          setAdminDocExists(false);
        }
      } else {
        setAdminDocExists(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // One-time bounded public portfolio fetch on mount
  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [profileSnap, projSnap, modelSnap, pubSnap, capSnap, expSnap, certSnap] = await Promise.all([
        getDoc(doc(db, 'site', 'profile')),
        getDocs(query(collection(db, 'projects'), orderBy('order', 'asc'), limit(50))),
        getDocs(query(collection(db, 'models3d'), orderBy('order', 'asc'), limit(30))),
        getDocs(query(collection(db, 'publications'), orderBy('order', 'asc'), limit(50))),
        getDocs(query(collection(db, 'capabilities'), orderBy('order', 'asc'), limit(20))),
        getDocs(query(collection(db, 'experience'), orderBy('order', 'asc'), limit(30))),
        getDocs(query(collection(db, 'certificates'), orderBy('order', 'asc'), limit(40))),
      ]);

      const hasCloudData =
        profileSnap.exists() ||
        !projSnap.empty ||
        !modelSnap.empty ||
        !pubSnap.empty ||
        !capSnap.empty ||
        !expSnap.empty ||
        !certSnap.empty;

      setIsSeeded(hasCloudData);

      if (profileSnap.exists()) {
        const d = profileSnap.data();
        setProfile({
          name: String(d.name ?? DEFAULT_PROFILE_DATA.name),
          roleLine: String(d.roleLine ?? DEFAULT_PROFILE_DATA.roleLine),
          email: String(d.email ?? DEFAULT_PROFILE_DATA.email),
          headline: String(d.headline ?? DEFAULT_PROFILE_DATA.headline),
          lead: String(d.lead ?? DEFAULT_PROFILE_DATA.lead),
          bioLead: String(d.bioLead ?? DEFAULT_PROFILE_DATA.bioLead),
          bioBody: String(d.bioBody ?? DEFAULT_PROFILE_DATA.bioBody),
          heroImage: String(d.heroImage ?? DEFAULT_PROFILE_DATA.heroImage),
          heroImageAlt: String(d.heroImageAlt ?? DEFAULT_PROFILE_DATA.heroImageAlt),
          proofMetrics: Array.isArray(d.proofMetrics) ? d.proofMetrics : DEFAULT_PROFILE_DATA.proofMetrics,
          socials: Array.isArray(d.socials) ? d.socials : DEFAULT_PROFILE_DATA.socials,
          aboutTitle:
            typeof d.aboutTitle === 'string' && d.aboutTitle.trim()
              ? d.aboutTitle
              : DEFAULT_PROFILE_DATA.aboutTitle,
          aboutImage: typeof d.aboutImage === 'string' ? d.aboutImage : '',
          aboutImageAlt: typeof d.aboutImageAlt === 'string' ? d.aboutImageAlt : '',
          capabilitiesTitle:
            typeof d.capabilitiesTitle === 'string' && d.capabilitiesTitle.trim()
              ? d.capabilitiesTitle
              : DEFAULT_PROFILE_DATA.capabilitiesTitle,
          capabilitiesSubtitle:
            typeof d.capabilitiesSubtitle === 'string'
              ? d.capabilitiesSubtitle
              : DEFAULT_PROFILE_DATA.capabilitiesSubtitle,
          experienceTitle:
            typeof d.experienceTitle === 'string' && d.experienceTitle.trim()
              ? d.experienceTitle
              : DEFAULT_PROFILE_DATA.experienceTitle,
          experienceSubtitle:
            typeof d.experienceSubtitle === 'string'
              ? d.experienceSubtitle
              : DEFAULT_PROFILE_DATA.experienceSubtitle,
          certificatesTitle:
            typeof d.certificatesTitle === 'string' && d.certificatesTitle.trim()
              ? d.certificatesTitle
              : DEFAULT_PROFILE_DATA.certificatesTitle,
          certificatesSubtitle:
            typeof d.certificatesSubtitle === 'string'
              ? d.certificatesSubtitle
              : DEFAULT_PROFILE_DATA.certificatesSubtitle,
          projectCategories: Array.isArray(d.projectCategories)
            ? d.projectCategories
                .map((item) => cleanCategoryLabel(String(item ?? '')))
                .filter(Boolean)
                .slice(0, LIMITS.profile.projectCategoriesMax)
            : [],
        });
      }

      if (!projSnap.empty) {
        setProjects(
          projSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title ?? ''),
              context: String(d.context ?? ''),
              category: (d.category as ProjectItem['category']) ?? 'Unity',
              year: String(d.year ?? ''),
              timeline: String(d.timeline ?? ''),
              role: String(d.role ?? ''),
              stack: Array.isArray(d.stack) ? d.stack.map(String) : [],
              summary: String(d.summary ?? ''),
              featured: Boolean(d.featured),
              visualType: (d.visualType as ProjectItem['visualType']) ?? 'photo',
              imageSrc: String(d.imageSrc ?? ''),
              imageAlt: String(d.imageAlt ?? ''),
              outcomeMetric: String(d.outcomeMetric ?? ''),
              outcomeContext: String(d.outcomeContext ?? ''),
              overview: String(d.overview ?? ''),
              technicalDetails: String(d.technicalDetails ?? ''),
              approach: String(d.approach ?? ''),
              result: String(d.result ?? ''),
              repoUrl: String(d.repoUrl ?? ''),
              order: Number(d.order ?? 0),
              ownerId: typeof d.ownerId === 'string' ? d.ownerId : undefined,
            };
          })
        );
      }

      if (!modelSnap.empty) {
        setModels3d(
          modelSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title ?? ''),
              subtitle: String(d.subtitle ?? ''),
              description: String(d.description ?? ''),
              tools: String(d.tools ?? ''),
              year: String(d.year ?? ''),
              sourceType: (d.sourceType as Model3DSourceType) ?? 'optical-rig',
              modelUrl: String(d.modelUrl ?? ''),
              thumbnailSrc: String(d.thumbnailSrc ?? ''),
              defaultFinish:
                (d.defaultFinish as ManagedModel3D['defaultFinish']) ?? 'matte',
              linkedProjectId: String(d.linkedProjectId ?? ''),
              order: Number(d.order ?? 0),
              ownerId: typeof d.ownerId === 'string' ? d.ownerId : undefined,
            };
          })
        );
      }

      if (!pubSnap.empty) {
        setPublications(
          pubSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title ?? ''),
              authors: String(d.authors ?? ''),
              venue: String(d.venue ?? ''),
              venueShort: String(d.venueShort ?? ''),
              type: (d.type as PublicationItem['type']) ?? 'Conference',
              year: String(d.year ?? ''),
              award: String(d.award ?? ''),
              abstract: String(d.abstract ?? ''),
              keyTakeaway: String(d.keyTakeaway ?? ''),
              doi: String(d.doi ?? ''),
              bibtex: String(d.bibtex ?? ''),
              order: Number(d.order ?? 0),
              ownerId: typeof d.ownerId === 'string' ? d.ownerId : undefined,
            };
          })
        );
      }

      if (!capSnap.empty) {
        setCapabilities(
          capSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              index: String(d.index ?? ''),
              title: String(d.title ?? ''),
              description: String(d.description ?? ''),
              tools: String(d.tools ?? ''),
              order: Number(d.order ?? 0),
              ownerId: typeof d.ownerId === 'string' ? d.ownerId : undefined,
            };
          })
        );
      }

      if (!expSnap.empty) {
        setExperience(
          expSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              period: String(d.period ?? ''),
              role: String(d.role ?? ''),
              organization: String(d.organization ?? ''),
              location: String(d.location ?? ''),
              note: String(d.note ?? ''),
              order: Number(d.order ?? 0),
              ownerId: typeof d.ownerId === 'string' ? d.ownerId : undefined,
            };
          })
        );
      }

      if (!certSnap.empty) {
        setCertificates(
          certSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title ?? ''),
              issuer: String(d.issuer ?? ''),
              year: String(d.year ?? ''),
              credentialId: String(d.credentialId ?? ''),
              credentialUrl: String(d.credentialUrl ?? ''),
              note: String(d.note ?? ''),
              imageSrc: String(d.imageSrc ?? ''),
              order: Number(d.order ?? 0),
              ownerId: typeof d.ownerId === 'string' ? d.ownerId : undefined,
            };
          })
        );
      } else {
        setCertificates([]);
      }
    } catch (error) {
      console.error('Could not fetch remote portfolio data, using starter defaults:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const signIn = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
    setInquiries([]);
  }, []);

  const loadInquiries = useCallback(async () => {
    if (!auth.currentUser || !isAdmin) return;
    try {
      const snap = await getDocs(
        query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(50))
      );
      setInquiries(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          const ts = d.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: docSnap.id,
            name: String(d.name ?? ''),
            email: String(d.email ?? ''),
            topic: String(d.topic ?? ''),
            message: String(d.message ?? ''),
            status: (d.status as InquiryItem['status']) ?? 'new',
            createdAtMs: typeof ts?.toMillis === 'function' ? ts.toMillis() : Date.now(),
          };
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'inquiries');
    }
  }, [isAdmin]);

  // Explicit one-click starter seed by authenticated admin (never runs automatically)
  const seedStarterContent = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in first.');
    try {
      const batch = writeBatch(db);
      const profileRef = doc(db, 'site', 'profile');
      batch.set(profileRef, {
        name: clip(DEFAULT_PROFILE_DATA.name, LIMITS.profile.name),
        roleLine: clip(DEFAULT_PROFILE_DATA.roleLine, LIMITS.profile.roleLine),
        email: clip(DEFAULT_PROFILE_DATA.email, LIMITS.profile.email),
        headline: clip(DEFAULT_PROFILE_DATA.headline, LIMITS.profile.headline),
        lead: clip(DEFAULT_PROFILE_DATA.lead, LIMITS.profile.lead),
        bioLead: clip(DEFAULT_PROFILE_DATA.bioLead, LIMITS.profile.bioLead),
        bioBody: clip(DEFAULT_PROFILE_DATA.bioBody, LIMITS.profile.bioBody),
        heroImage: clip(DEFAULT_PROFILE_DATA.heroImage, LIMITS.profile.heroImage),
        heroImageAlt: clip(DEFAULT_PROFILE_DATA.heroImageAlt, LIMITS.profile.heroImageAlt),
        proofMetrics: DEFAULT_PROFILE_DATA.proofMetrics.slice(0, LIMITS.profile.proofMetricsMax),
        socials: DEFAULT_PROFILE_DATA.socials.slice(0, LIMITS.profile.socialsMax),
        updatedAt: serverTimestamp(),
      });

      INITIAL_PROJECTS.forEach((p, idx) => {
        batch.set(doc(db, 'projects', p.id), {
          title: clip(p.title, LIMITS.project.title),
          context: clip(p.context, LIMITS.project.context),
          category: p.category,
          year: clip(p.year, LIMITS.project.year),
          timeline: clip(p.timeline, LIMITS.project.timeline),
          role: clip(p.role, LIMITS.project.role),
          stack: p.stack.slice(0, LIMITS.project.stackMax).map((s) => clip(s, LIMITS.project.stackItem)),
          summary: clip(p.summary, LIMITS.project.summary),
          featured: Boolean(p.featured),
          visualType: p.visualType,
          imageSrc: normalizeProjectImageSrc(p.imageSrc ?? ''),
          imageAlt: clip(p.imageAlt ?? '', LIMITS.project.imageAlt),
          outcomeMetric: clip(p.outcomeMetric, LIMITS.project.outcomeMetric),
          outcomeContext: clip(p.outcomeContext, LIMITS.project.outcomeContext),
          overview: clip(p.overview, LIMITS.project.overview),
          technicalDetails: clip(p.technicalDetails, LIMITS.project.technicalDetails),
          approach: clip(p.approach, LIMITS.project.approach),
          result: clip(p.result, LIMITS.project.result),
          repoUrl: clip(p.repoUrl ?? '', LIMITS.project.repoUrl),
          order: idx,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      INITIAL_MODELS_3D.forEach((m, idx) => {
        batch.set(doc(db, 'models3d', m.id), {
          title: clip(m.title, LIMITS.model3d.title),
          subtitle: clip(m.subtitle, LIMITS.model3d.subtitle),
          description: clip(m.description, LIMITS.model3d.description),
          tools: clip(m.tools, LIMITS.model3d.tools),
          year: clip(m.year, LIMITS.model3d.year),
          sourceType: m.sourceType,
          modelUrl: clip(m.modelUrl, LIMITS.model3d.modelUrl),
          thumbnailSrc: normalizeProjectImageSrc(m.thumbnailSrc),
          defaultFinish: m.defaultFinish,
          linkedProjectId: clip(m.linkedProjectId, LIMITS.model3d.linkedProjectId),
          order: idx,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      INITIAL_PUBLICATIONS.forEach((pub, idx) => {
        batch.set(doc(db, 'publications', pub.id), {
          title: clip(pub.title, LIMITS.publication.title),
          authors: clip(pub.authors, LIMITS.publication.authors),
          venue: clip(pub.venue, LIMITS.publication.venue),
          venueShort: clip(pub.venueShort, LIMITS.publication.venueShort),
          type: pub.type,
          year: clip(pub.year, LIMITS.publication.year),
          award: clip(pub.award ?? '', LIMITS.publication.award),
          abstract: clip(pub.abstract, LIMITS.publication.abstract),
          keyTakeaway: clip(pub.keyTakeaway, LIMITS.publication.keyTakeaway),
          doi: clip(pub.doi, LIMITS.publication.doi),
          bibtex: clip(pub.bibtex, LIMITS.publication.bibtex),
          order: idx,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      INITIAL_CAPABILITIES.forEach((cap, idx) => {
        batch.set(doc(db, 'capabilities', cap.id), {
          index: clip(cap.index, LIMITS.capability.index),
          title: clip(cap.title, LIMITS.capability.title),
          description: clip(cap.description, LIMITS.capability.description),
          tools: clip(cap.tools, LIMITS.capability.tools),
          order: idx,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      INITIAL_EXPERIENCE.forEach((exp, idx) => {
        batch.set(doc(db, 'experience', exp.id), {
          period: clip(exp.period, LIMITS.experience.period),
          role: clip(exp.role, LIMITS.experience.role),
          organization: clip(exp.organization, LIMITS.experience.organization),
          location: clip(exp.location, LIMITS.experience.location),
          note: clip(exp.note, LIMITS.experience.note),
          order: idx,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      await batch.commit();
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
    }
  }, [refreshPublicData]);

  const saveProfile = useCallback(async (next: SiteProfileData) => {
    const cleanProfile: SiteProfileData = {
      name: clip(next.name, LIMITS.profile.name),
      roleLine: clip(next.roleLine, LIMITS.profile.roleLine),
      email: clip(next.email, LIMITS.profile.email),
      headline: clip(next.headline, LIMITS.profile.headline),
      lead: clip(next.lead, LIMITS.profile.lead),
      bioLead: clip(next.bioLead, LIMITS.profile.bioLead),
      bioBody: clip(next.bioBody, LIMITS.profile.bioBody),
      heroImage: clip(next.heroImage, LIMITS.profile.heroImage),
      heroImageAlt: clip(next.heroImageAlt, LIMITS.profile.heroImageAlt),
      proofMetrics: next.proofMetrics
        .slice(0, LIMITS.profile.proofMetricsMax)
        .map((m) => ({
          value: clip(m.value, LIMITS.profile.metricValue),
          label: clip(m.label, LIMITS.profile.metricLabel),
        })),
      socials: next.socials
        .slice(0, LIMITS.profile.socialsMax)
        .map((s) => ({
          label: clip(s.label, LIMITS.profile.socialLabel),
          href: clip(s.href, LIMITS.profile.socialHref),
        })),
      aboutTitle: clip(next.aboutTitle, LIMITS.profile.aboutTitle),
      aboutImage: normalizeProjectImageSrc(next.aboutImage),
      aboutImageAlt: clip(next.aboutImageAlt, LIMITS.profile.aboutImageAlt),
      capabilitiesTitle: clip(next.capabilitiesTitle, LIMITS.profile.sectionTitle),
      capabilitiesSubtitle: clip(next.capabilitiesSubtitle, LIMITS.profile.sectionSubtitle),
      experienceTitle: clip(next.experienceTitle, LIMITS.profile.sectionTitle),
      experienceSubtitle: clip(next.experienceSubtitle, LIMITS.profile.sectionSubtitle),
      certificatesTitle: clip(next.certificatesTitle, LIMITS.profile.sectionTitle),
      certificatesSubtitle: clip(next.certificatesSubtitle, LIMITS.profile.sectionSubtitle),
      projectCategories: (Array.isArray(next.projectCategories) ? next.projectCategories : [])
        .map((c) => cleanCategoryLabel(c))
        .filter(Boolean)
        .slice(0, LIMITS.profile.projectCategoriesMax),
    };

    try {
      await setDoc(doc(db, 'site', 'profile'), {
        ...cleanProfile,
        updatedAt: serverTimestamp(),
      });
      setProfile(cleanProfile);
      setIsSeeded(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'site/profile');
    }
  }, []);

  const projectCategories = useMemo(
    () => mergeProjectCategories(profile.projectCategories, projects),
    [profile.projectCategories, projects]
  );

  const addProjectCategory = useCallback(
    async (rawName: string): Promise<string> => {
      const cleaned = cleanCategoryLabel(rawName);
      if (!cleaned) return '';
      const currentAll = mergeProjectCategories(profile.projectCategories, projects);
      if (categoryExists(currentAll, cleaned)) {
        const existing = currentAll.find(
          (c) => c.toLowerCase() === cleaned.toLowerCase()
        );
        return existing ?? cleaned;
      }

      const nextSaved = [...profile.projectCategories, cleaned].slice(
        0,
        LIMITS.profile.projectCategoriesMax
      );
      await saveProfile({ ...profile, projectCategories: nextSaved });
      return cleaned;
    },
    [profile, projects, saveProfile]
  );

  const upsertProject = useCallback(async (project: ManagedProject, isNew: boolean) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in first.');
    const safeId = isNew ? slugifyId(project.id || project.title, 'proj') : project.id;
    const ref = doc(db, 'projects', safeId);

    const editableFields = {
      title: clip(project.title, LIMITS.project.title),
      context: clip(project.context, LIMITS.project.context),
      category: clip(cleanCategoryLabel(project.category) || 'Unity', LIMITS.project.category),
      year: clip(project.year, LIMITS.project.year),
      timeline: clip(project.timeline, LIMITS.project.timeline),
      role: clip(project.role, LIMITS.project.role),
      stack: project.stack
        .map((s) => clip(s, LIMITS.project.stackItem))
        .filter(Boolean)
        .slice(0, LIMITS.project.stackMax),
      summary: clip(project.summary, LIMITS.project.summary),
      featured: Boolean(project.featured),
      visualType: project.visualType,
      imageSrc: normalizeProjectImageSrc(project.imageSrc ?? ''),
      imageAlt: clip(project.imageAlt ?? '', LIMITS.project.imageAlt),
      outcomeMetric: clip(project.outcomeMetric, LIMITS.project.outcomeMetric),
      outcomeContext: clip(project.outcomeContext, LIMITS.project.outcomeContext),
      overview: clip(project.overview, LIMITS.project.overview),
      technicalDetails: clip(project.technicalDetails, LIMITS.project.technicalDetails),
      approach: clip(project.approach, LIMITS.project.approach),
      result: clip(project.result, LIMITS.project.result),
      repoUrl: clip(project.repoUrl ?? '', LIMITS.project.repoUrl),
      order: Number.isFinite(project.order) ? project.order : 0,
      updatedAt: serverTimestamp(),
    };

    try {
      if (isNew) {
        await setDoc(ref, {
          ...editableFields,
          ownerId: uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, editableFields);
      }

      const saved: ManagedProject = {
        ...project,
        ...editableFields,
        id: safeId,
        ownerId: project.ownerId ?? uid,
      };
      setProjects((prev) => {
        const filtered = prev.filter((item) => item.id !== safeId);
        return [...filtered, saved].sort((a, b) => a.order - b.order);
      });
      setIsSeeded(true);
    } catch (error) {
      handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `projects/${safeId}`);
    }
  }, []);

  const toggleProjectFeatured = useCallback(async (id: string, featured: boolean) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in first.');

    const target = projects.find((p) => p.id === id);
    if (!target) return;

    // Optimistic update for responsive switch feel
    setProjects((prev) =>
      prev.map((item) => (item.id === id ? { ...item, featured } : item))
    );

    try {
      await updateDoc(doc(db, 'projects', id), {
        featured,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      // Revert optimistic state on failure
      setProjects((prev) =>
        prev.map((item) => (item.id === id ? { ...item, featured: !featured } : item))
      );
      handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
    }
  }, [projects]);

  const deleteProject = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'projects', id));
      setProjects((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
    }
  }, []);

  const upsertModel3D = useCallback(async (model: ManagedModel3D, isNew: boolean) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in first.');
    const safeId = isNew ? slugifyId(model.id || model.title, 'model3d') : model.id;
    const ref = doc(db, 'models3d', safeId);

    const editableFields = {
      title: clip(model.title, LIMITS.model3d.title),
      subtitle: clip(model.subtitle, LIMITS.model3d.subtitle),
      description: clip(model.description, LIMITS.model3d.description),
      tools: clip(model.tools, LIMITS.model3d.tools),
      year: clip(model.year, LIMITS.model3d.year),
      sourceType: model.sourceType,
      modelUrl: clip(model.modelUrl, LIMITS.model3d.modelUrl),
      thumbnailSrc: normalizeProjectImageSrc(model.thumbnailSrc),
      defaultFinish: model.defaultFinish,
      linkedProjectId: clip(model.linkedProjectId, LIMITS.model3d.linkedProjectId),
      order: Number.isFinite(model.order) ? model.order : 0,
      updatedAt: serverTimestamp(),
    };

    const shouldCreate = isNew || !model.ownerId;
    try {
      if (shouldCreate) {
        await setDoc(ref, {
          ...editableFields,
          ownerId: uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, editableFields);
      }

      const saved: ManagedModel3D = {
        ...model,
        ...editableFields,
        id: safeId,
        ownerId: model.ownerId ?? uid,
      };
      setModels3d((prev) => {
        const filtered = prev.filter((item) => item.id !== safeId);
        return [...filtered, saved].sort((a, b) => a.order - b.order);
      });
      setIsSeeded(true);
    } catch (error) {
      handleFirestoreError(
        error,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `models3d/${safeId}`
      );
    }
  }, []);

  const deleteModel3D = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'models3d', id));
      setModels3d((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `models3d/${id}`);
    }
  }, []);

  const upsertPublication = useCallback(async (pub: ManagedPublication, isNew: boolean) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in first.');
    const safeId = isNew ? slugifyId(pub.id || pub.title, 'pub') : pub.id;
    const ref = doc(db, 'publications', safeId);

    const editableFields = {
      title: clip(pub.title, LIMITS.publication.title),
      authors: clip(pub.authors, LIMITS.publication.authors),
      venue: clip(pub.venue, LIMITS.publication.venue),
      venueShort: clip(pub.venueShort, LIMITS.publication.venueShort),
      type: pub.type,
      year: clip(pub.year, LIMITS.publication.year),
      award: clip(pub.award ?? '', LIMITS.publication.award),
      abstract: clip(pub.abstract, LIMITS.publication.abstract),
      keyTakeaway: clip(pub.keyTakeaway, LIMITS.publication.keyTakeaway),
      doi: clip(pub.doi, LIMITS.publication.doi),
      bibtex: clip(pub.bibtex, LIMITS.publication.bibtex),
      order: Number.isFinite(pub.order) ? pub.order : 0,
      updatedAt: serverTimestamp(),
    };

    try {
      if (isNew) {
        await setDoc(ref, {
          ...editableFields,
          ownerId: uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, editableFields);
      }

      const saved: ManagedPublication = {
        ...pub,
        ...editableFields,
        id: safeId,
        ownerId: pub.ownerId ?? uid,
      };
      setPublications((prev) => {
        const filtered = prev.filter((item) => item.id !== safeId);
        return [...filtered, saved].sort((a, b) => a.order - b.order);
      });
      setIsSeeded(true);
    } catch (error) {
      handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `publications/${safeId}`);
    }
  }, []);

  const deletePublication = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'publications', id));
      setPublications((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `publications/${id}`);
    }
  }, []);

  const upsertCapability = useCallback(async (cap: ManagedCapability, isNew: boolean) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in first.');
    const safeId = isNew ? slugifyId(cap.id || cap.title, 'cap') : cap.id;
    const ref = doc(db, 'capabilities', safeId);

    const editableFields = {
      index: clip(cap.index, LIMITS.capability.index),
      title: clip(cap.title, LIMITS.capability.title),
      description: clip(cap.description, LIMITS.capability.description),
      tools: clip(cap.tools, LIMITS.capability.tools),
      order: Number.isFinite(cap.order) ? cap.order : 0,
      updatedAt: serverTimestamp(),
    };

    try {
      if (isNew) {
        await setDoc(ref, {
          ...editableFields,
          ownerId: uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, editableFields);
      }

      const saved: ManagedCapability = {
        ...cap,
        ...editableFields,
        id: safeId,
        ownerId: cap.ownerId ?? uid,
      };
      setCapabilities((prev) => {
        const filtered = prev.filter((item) => item.id !== safeId);
        return [...filtered, saved].sort((a, b) => a.order - b.order);
      });
      setIsSeeded(true);
    } catch (error) {
      handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `capabilities/${safeId}`);
    }
  }, []);

  const deleteCapability = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'capabilities', id));
      setCapabilities((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `capabilities/${id}`);
    }
  }, []);

  const upsertExperience = useCallback(async (exp: ManagedExperience, isNew: boolean) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in first.');
    const safeId = isNew ? slugifyId(exp.id || `${exp.period}-${exp.organization}`, 'exp') : exp.id;
    const ref = doc(db, 'experience', safeId);

    const editableFields = {
      period: clip(exp.period, LIMITS.experience.period),
      role: clip(exp.role, LIMITS.experience.role),
      organization: clip(exp.organization, LIMITS.experience.organization),
      location: clip(exp.location, LIMITS.experience.location),
      note: clip(exp.note, LIMITS.experience.note),
      order: Number.isFinite(exp.order) ? exp.order : 0,
      updatedAt: serverTimestamp(),
    };

    try {
      if (isNew) {
        await setDoc(ref, {
          ...editableFields,
          ownerId: uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, editableFields);
      }

      const saved: ManagedExperience = {
        ...exp,
        ...editableFields,
        id: safeId,
        ownerId: exp.ownerId ?? uid,
      };
      setExperience((prev) => {
        const filtered = prev.filter((item) => item.id !== safeId);
        return [...filtered, saved].sort((a, b) => a.order - b.order);
      });
      setIsSeeded(true);
    } catch (error) {
      handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `experience/${safeId}`);
    }
  }, []);

  const deleteExperience = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'experience', id));
      setExperience((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `experience/${id}`);
    }
  }, []);

  const upsertCertificate = useCallback(async (cert: ManagedCertificate, isNew: boolean) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in first.');
    const safeId = isNew ? slugifyId(cert.id || cert.title, 'cert') : cert.id;
    const ref = doc(db, 'certificates', safeId);

    const editableFields = {
      title: clip(cert.title, LIMITS.certificate.title),
      issuer: clip(cert.issuer, LIMITS.certificate.issuer),
      year: clip(cert.year, LIMITS.certificate.year),
      credentialId: clip(cert.credentialId, LIMITS.certificate.credentialId),
      credentialUrl: clip(cert.credentialUrl, LIMITS.certificate.credentialUrl),
      note: clip(cert.note, LIMITS.certificate.note),
      imageSrc: normalizeProjectImageSrc(cert.imageSrc),
      order: Number.isFinite(cert.order) ? cert.order : 0,
      updatedAt: serverTimestamp(),
    };

    const shouldCreate = isNew || !cert.ownerId;
    try {
      if (shouldCreate) {
        await setDoc(ref, {
          ...editableFields,
          ownerId: uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, editableFields);
      }

      const saved: ManagedCertificate = {
        ...cert,
        ...editableFields,
        id: safeId,
        ownerId: cert.ownerId ?? uid,
      };
      setCertificates((prev) => {
        const filtered = prev.filter((item) => item.id !== safeId);
        return [...filtered, saved].sort((a, b) => a.order - b.order);
      });
      setIsSeeded(true);
    } catch (error) {
      handleFirestoreError(
        error,
        shouldCreate ? OperationType.CREATE : OperationType.UPDATE,
        `certificates/${safeId}`
      );
    }
  }, []);

  const deleteCertificate = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'certificates', id));
      setCertificates((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `certificates/${id}`);
    }
  }, []);

  const submitInquiry = useCallback(
    async (input: { name: string; email: string; topic: string; message: string }) => {
      const id = `inq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(doc(db, 'inquiries', id), {
          name: clip(input.name, LIMITS.inquiry.name),
          email: clip(input.email, LIMITS.inquiry.email),
          topic: clip(input.topic, LIMITS.inquiry.topic),
          message: clip(input.message, LIMITS.inquiry.message),
          status: 'new',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `inquiries/${id}`);
      }
    },
    []
  );

  const updateInquiryStatus = useCallback(async (id: string, status: InquiryItem['status']) => {
    try {
      await updateDoc(doc(db, 'inquiries', id), { status });
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
    }
  }, []);

  const deleteInquiry = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
    }
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      profile,
      projectCategories,
      projects,
      models3d,
      publications,
      capabilities,
      experience,
      certificates,
      inquiries,
      loading,
      isSeeded,
      authReady,
      user,
      isAdmin,
      signIn,
      signOut,
      refreshPublicData,
      loadInquiries,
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
      submitInquiry,
      updateInquiryStatus,
      deleteInquiry,
    }),
    [
      profile,
      projectCategories,
      projects,
      models3d,
      publications,
      capabilities,
      experience,
      certificates,
      inquiries,
      loading,
      isSeeded,
      authReady,
      user,
      isAdmin,
      signIn,
      signOut,
      refreshPublicData,
      loadInquiries,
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
      submitInquiry,
      updateInquiryStatus,
      deleteInquiry,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
