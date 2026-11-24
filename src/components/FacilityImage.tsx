import { Building2 } from 'lucide-react';
import { useState } from 'react';

interface FacilityImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function FacilityImage({ src, alt, title, className = '' }: FacilityImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFF4FF] text-[#434655] border border-[#DCE9FF] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="h-7 w-7 text-[#1D4ED8] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#0B1C30] px-4 text-center">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
}
