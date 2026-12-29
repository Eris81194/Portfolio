export const DEFAULT_PROJECT_CATEGORIES = [
  'Unity',
  'Lab',
  '3D Models',
  'Shaders',
] as const;

export const CATEGORY_SECTION_DESCRIPTIONS: Record<string, string> = {
  unity: 'Real-time environments, C# gameplay systems, and lighting pipelines built in Unity.',
  lab: 'University HCI lab prototypes, hardware-software bridges, and empirical study rigs.',
  '3d models': 'Hard-surface assets, procedural geometry, and real-time look-development studies.',
  shaders: 'Custom HLSL materials, compute-shader simulations, and optical rendering experiments.',
  'vr & lab': 'Spatial OpenXR prototypes, headset benchmarks, and interdisciplinary lab builds.',
};

export function normalizeCategoryKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function cleanCategoryLabel(value: string): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, 60);
}

/**
 * Returns the ordered, deduplicated list of project categories:
 * 1. Default preset categories (Unity, Lab, 3D Models, Shaders)
 * 2. Custom categories persisted in Firestore
 * 3. Any category currently assigned to an existing project (e.g., legacy entries)
 */
export function mergeProjectCategories(
  savedCategories: string[],
  projects: Array<{ category: string }>
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const pushUnique = (raw: string) => {
    const cleaned = cleanCategoryLabel(raw);
    if (!cleaned) return;
    const key = normalizeCategoryKey(cleaned);
    if (seen.has(key)) return;
    seen.add(key);
    result.push(cleaned);
  };

  DEFAULT_PROJECT_CATEGORIES.forEach(pushUnique);
  savedCategories.forEach(pushUnique);
  projects.forEach((p) => pushUnique(p.category));

  return result;
}

export function findCanonicalCategory(categories: string[], candidate: string): string | null {
  const key = normalizeCategoryKey(candidate);
  if (!key) return null;
  for (const cat of categories) {
    if (normalizeCategoryKey(cat) === key) {
      return cat;
    }
  }
  return null;
}

export function categoryExists(categories: string[], candidate: string): boolean {
  return findCanonicalCategory(categories, candidate) !== null;
}

export function categorySectionDescription(category: string): string {
  const key = normalizeCategoryKey(category);
  return (
    CATEGORY_SECTION_DESCRIPTIONS[key] ??
    `Projects and studies categorized under ${category}.`
  );
}

export function categorySectionId(category: string): string {
  const slug = category
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `category-${slug || 'other'}`;
}
