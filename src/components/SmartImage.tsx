import { useState } from 'react';
import { Mountain } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function SmartImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#e7deff] via-[#f2edff] to-[#fce8ee] text-brand-dark/70 ${className}`}
      >
        <Mountain size={32} strokeWidth={1.6} aria-hidden="true" />
        <span className="mt-2 px-4 text-center text-xs font-medium text-ink-secondary">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
