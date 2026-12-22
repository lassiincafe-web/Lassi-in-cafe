import React, { memo, useState } from 'react';
import { getProductVisual } from '../data/imageManifest.ts';

interface ProductVisualProps {
  productId: string;
  productName: string;
  customImageUrl?: string;
  variant?: 'card' | 'featured' | 'thumb';
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = memo(({
  productId,
  productName,
  customImageUrl,
  variant = 'card',
  className = '',
}) => {
  const manifest = getProductVisual(productId);
  const [imgFailed, setImgFailed] = useState(false);

  const photoSrc = customImageUrl || manifest.studioPhoto;

  if (photoSrc && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#181410] ${className}`}>
        <img
          src={photoSrc}
          alt={manifest.alt || productName}
          loading={variant === 'featured' ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={variant === 'featured' ? 'high' : 'low'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={
            customImageUrl || variant === 'thumb'
              ? undefined
              : {
                  objectPosition: manifest.objectPosition,
                }
          }
          className="w-full h-full object-cover md:transition-transform md:duration-300 md:group-hover:scale-[1.03]"
        />
        {variant !== 'thumb' && (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#171310]/95 via-[#171310]/60 to-transparent pointer-events-none"
            />
            <div className="absolute inset-x-0 bottom-0 px-2.5 pb-2 pt-3 pointer-events-none">
              <p className="text-[9.5px] tracking-[0.12em] uppercase font-medium text-[#D6B779] truncate leading-tight">
                {manifest.garnishLabel}
              </p>
              <p className="text-[11px] tracking-[0.06em] uppercase font-semibold text-[#F8F3E9] truncate leading-tight mt-0.5">
                {productName}
              </p>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center p-3 text-center ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${manifest.backdropHex} 0%, #E6D8C3 100%)`,
      }}
      role="img"
      aria-label={manifest.alt || productName}
    >
      <span
        className="text-[10px] uppercase tracking-[0.12em] font-medium mb-1"
        style={{ color: manifest.secondaryHex }}
      >
        {manifest.garnishLabel}
      </span>
      <span
        className="font-display text-sm font-semibold leading-snug"
        style={{ color: manifest.accentHex }}
      >
        {productName}
      </span>
    </div>
  );
});
ProductVisual.displayName = 'ProductVisual';
