import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolveAssetUrl } from '../lib/assetUrl';

interface EditorialImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  fallbackMeta?: string;
  className?: string;
  priority?: boolean;
}

export function EditorialImage({
  src,
  alt,
  fallbackTitle,
  fallbackMeta,
  className = 'w-full h-full object-cover',
  priority = false,
}: EditorialImageProps) {
  const resolvedSrc = resolveAssetUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-[#e7e8e4] via-[#efefec] to-[#dcdfd9] text-ink select-none"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-ink-subtle tracking-tight">
            {fallbackMeta || 'Visual Archive'}
          </span>
          <ImageOff className="w-4 h-4 text-ink-subtle" aria-hidden="true" />
        </div>
        <span className="font-display text-2xl font-semibold tracking-tight text-ink">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
