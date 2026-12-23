import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  /** CSS width the picture takes, so phones download the small file. */
  sizes: string;
  eager?: boolean;
  className?: string;
}

const smallVersion = (src: string) =>
  src.startsWith('/products/') && src.endsWith('.webp') ? src.replace(/\.webp$/, '-480.webp') : null;

/** Fills its square parent. A missing file shows an icon, never overlapping alt text. */
export const ProductImage: React.FC<ProductImageProps> = ({ src, alt, sizes, eager, className = '' }) => {
  const [failed, setFailed] = useState<{ src: string; level: 1 | 2 } | null>(null);
  const level = failed?.src === src ? failed.level : 0;
  const small = level === 0 ? smallVersion(src) : null;

  if (level === 2) {
    return (
      <span role="img" aria-label={alt} className="grid h-full w-full place-items-center text-ice">
        <ImageOff className="h-8 w-8" aria-hidden />
      </span>
    );
  }

  return (
    <img
      // A new picture gets a new element, so the previous variant never lingers.
      key={src}
      src={src}
      srcSet={small ? `${small} 480w, ${src} 1000w` : undefined}
      sizes={small ? sizes : undefined}
      alt={alt}
      width={1000}
      height={1000}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onError={() => setFailed({ src, level: small ? 1 : 2 })}
      className={`h-full w-full object-contain ${className}`}
    />
  );
};

/** Warms the cache so tapping a color swaps the picture at once. */
export function preloadImage(src: string) {
  const img = new Image();
  img.src = smallVersion(src) ?? src;
}
