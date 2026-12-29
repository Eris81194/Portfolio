// Verbatim schema bounds synced with firebase-blueprint.json and firestore.rules
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const LIMITS = {
  profile: {
    name: 80,
    roleLine: 120,
    email: 160,
    headline: 140,
    lead: 500,
    bioLead: 320,
    bioBody: 1200,
    heroImage: 500,
    heroImageAlt: 300,
    proofMetricsMax: 6,
    metricValue: 40,
    metricLabel: 80,
    socialsMax: 8,
    socialLabel: 40,
    socialHref: 300,
    aboutTitle: 120,
    aboutImage: 500,
    aboutImageAlt: 300,
    sectionTitle: 80,
    sectionSubtitle: 260,
    projectCategoriesMax: 40,
  },
  project: {
    title: 120,
    context: 140,
    category: 60,
    year: 12,
    timeline: 60,
    role: 120,
    stackMax: 12,
    stackItem: 60,
    summary: 400,
    imageSrc: 500,
    imageDataUrlMax: 450_000,
    imageAlt: 300,
    outcomeMetric: 80,
    outcomeContext: 200,
    overview: 2000,
    technicalDetails: 2000,
    approach: 2000,
    result: 2000,
    repoUrl: 500,
  },
  publication: {
    title: 260,
    authors: 300,
    venue: 320,
    venueShort: 60,
    year: 12,
    award: 120,
    abstract: 3000,
    keyTakeaway: 400,
    doi: 500,
    bibtex: 3000,
  },
  capability: {
    index: 8,
    title: 120,
    description: 600,
    tools: 240,
  },
  experience: {
    period: 40,
    role: 120,
    organization: 140,
    location: 80,
    note: 600,
  },
  inquiry: {
    name: 120,
    email: 180,
    topic: 80,
    message: 2500,
  },
  model3d: {
    title: 120,
    subtitle: 180,
    description: 1200,
    tools: 200,
    year: 12,
    modelUrl: 500,
    thumbnailSrc: 500,
    thumbnailDataUrlMax: 450_000,
    linkedProjectId: 128,
  },
  certificate: {
    title: 160,
    issuer: 140,
    year: 16,
    credentialId: 100,
    credentialUrl: 500,
    note: 400,
    imageSrc: 500,
    imageDataUrlMax: 450_000,
  },
} as const;

export const IMAGE_DATA_URL_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function normalizeProjectImageSrc(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) {
    if (trimmed.length > LIMITS.project.imageDataUrlMax || !IMAGE_DATA_URL_PATTERN.test(trimmed)) {
      throw new Error('Uploaded thumbnail must be a valid JPEG, PNG, or WebP image under 450 KB.');
    }
    return trimmed;
  }
  return trimmed.slice(0, LIMITS.project.imageSrc);
}

export function slugifyId(input: string, fallbackPrefix = 'item'): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);

  if (cleaned.length >= 2 && ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}
