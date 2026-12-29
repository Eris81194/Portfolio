/**
 * Resolves bundled root-relative asset paths (like "/src/assets/images/...")
 * relative to Vite's configured base URL so they work on both root domains
 * and GitHub Pages project subpaths (https://user.github.io/repo/).
 */
export function resolveAssetUrl(src?: string): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/src/assets/')) {
    const base = import.meta.env.BASE_URL || './';
    return `${base.endsWith('/') ? base : `${base}/`}${trimmed.slice(1)}`;
  }
  return trimmed;
}
