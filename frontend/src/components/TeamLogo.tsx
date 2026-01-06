import { useState } from 'react';
import { motion } from 'framer-motion';

interface TeamLogoProps {
  readonly src: string | null | undefined;
  readonly alt: string;
  readonly size?: 'sm' | 'md' | 'lg' | 'xl';
  readonly className?: string;
  readonly showFallback?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
} as const;

const FALLBACK_COLORS = [
  'from-pitch-500 to-pitch-700',
  'from-gold-500 to-gold-700',
  'from-energy-500 to-energy-700',
  'from-stadium-500 to-stadium-700',
] as const;

const getColorIndex = (name: string): number => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % FALLBACK_COLORS.length;
};

export const TeamLogo = ({
  src,
  alt,
  size = 'md',
  className = '',
  showFallback = true,
}: TeamLogoProps): React.JSX.Element => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const sizeClass = SIZE_CLASSES[size];
  const colorClass = FALLBACK_COLORS[getColorIndex(alt)];

  const handleError = () => {
    setHasError(true);
    setIsLoading(false);
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  // No source or error - show fallback
  if (!src || hasError) {
    if (!showFallback) {return <></>;}

    return (
      <div
        className={`${sizeClass} rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center flex-shrink-0 ${className}`}
      >
        <span
          className="text-white font-bold"
          style={{
            fontSize: size === 'sm' ? '0.75rem' : size === 'md' ? '1rem' : size === 'lg' ? '1.25rem' : '1.5rem',
          }}
        >
          {alt.charAt(0).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div className={`${sizeClass} relative flex-shrink-0 ${className}`}>
      {/* Loading shimmer */}
      {isLoading ? <div className={`absolute inset-0 rounded-full shimmer ${sizeClass}`} /> : null}

      <motion.img
        alt={alt}
        className={`${sizeClass} object-contain transition-opacity duration-200 ${
          isLoading ? 'opacity-0' : 'opacity-100'
        }`}
        src={src}
        style={{
          // Ensure consistent sizing and transparency handling
          maxWidth: '100%',
          maxHeight: '100%',
          // Filter to ensure visibility on dark background if needed
          filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))',
        }}
        onError={handleError}
        onLoad={handleLoad}
      />
    </div>
  );
};
