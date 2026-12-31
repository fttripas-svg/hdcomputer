import { useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallbackTitle,
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0A1628] via-[#11223D] to-[#1C3356] p-6 text-center text-white"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#D4B05C]/30 bg-[#D4B05C]/10">
          <Layers className="h-5 w-5 text-[#E7C980]" aria-hidden="true" />
        </div>
        {fallbackTitle && (
          <p className="font-display text-lg font-medium text-white/90">{fallbackTitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
