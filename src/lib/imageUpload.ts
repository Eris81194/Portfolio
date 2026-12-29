export interface ProcessedThumbnail {
  dataUrl: string;
  width: number;
  height: number;
  approxKb: number;
}

const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_RAW_BYTES = 15 * 1024 * 1024; // 15 MB raw file limit
const TARGET_MAX_CHARS = 360_000; // comfortably under 450k rules cap and 1 MiB Firestore doc limit

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read image file. Please try another JPG, PNG, or WebP image.'));
    };
    img.src = objectUrl;
  });
}

function renderToDataUrl(
  img: HTMLImageElement,
  width: number,
  height: number,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser does not support canvas image optimization.');
  }
  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#f7f7f5';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL(mimeType, quality);
}

/**
 * Resizes and compresses a user-selected image file into a safe base64 data URL
 * suitable for storing directly in a Firestore project document.
 */
export async function processThumbnailUpload(file: File): Promise<ProcessedThumbnail> {
  if (!ACCEPTED_TYPES.has(file.type)) {
    throw new Error('Unsupported format. Please upload a JPG, PNG, WebP, or GIF image.');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Image is too large (max 15 MB before compression).');
  }

  const img = await loadImage(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) {
    throw new Error('Image dimensions could not be determined.');
  }

  const dimensionSteps = [960, 800, 640];
  const qualitySteps = [0.82, 0.72, 0.6, 0.48];
  const formats: Array<'image/webp' | 'image/jpeg'> = ['image/webp', 'image/jpeg'];

  for (const maxDim of dimensionSteps) {
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    for (const mime of formats) {
      for (const q of qualitySteps) {
        const dataUrl = renderToDataUrl(img, width, height, mime, q);
        if (!dataUrl.startsWith(`data:${mime};base64,`)) {
          // Browser doesn't support encoding this format (e.g., WebP on older Safari)
          break;
        }
        if (dataUrl.length <= TARGET_MAX_CHARS) {
          const base64Len = dataUrl.length - dataUrl.indexOf(',') - 1;
          const approxKb = Math.max(1, Math.round((base64Len * 3) / 4 / 1024));
          return { dataUrl, width, height, approxKb };
        }
      }
    }
  }

  throw new Error('Could not compress this image small enough for storage. Try a simpler image or paste a URL.');
}

export function isImageDataUrl(value: string | undefined): boolean {
  return Boolean(value && value.startsWith('data:image/'));
}
