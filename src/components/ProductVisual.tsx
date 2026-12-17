import React, { useState } from 'react';
import {
  Activity,
  Bandage,
  Package,
  Scissors,
  Sparkles,
  Stethoscope,
  Thermometer,
} from 'lucide-react';
import type { VisualKind } from '../types/marketplace';

interface ProductVisualProps {
  imageUrl?: string;
  fallbackKind: VisualKind;
  alt: string;
  sku: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  fallbackKind,
  alt,
  sku,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#F1F6F7] aspect-[4/3] ${className}`}
      >
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const renderGraphic = () => {
    switch (fallbackKind) {
      case 'gauze':
        return <Bandage className="w-12 h-12 text-[#0C9B91]" strokeWidth={1.5} />;
      case 'dental':
        return <Sparkles className="w-12 h-12 text-[#0C9B91]" strokeWidth={1.5} />;
      case 'thermometer':
        return (
          <Thermometer className="w-12 h-12 text-[#0C9B91]" strokeWidth={1.5} />
        );
      case 'surgical':
        return <Scissors className="w-12 h-12 text-[#0C9B91]" strokeWidth={1.5} />;
      case 'device':
        return <Activity className="w-12 h-12 text-[#0C9B91]" strokeWidth={1.5} />;
      case 'furniture':
        return (
          <Stethoscope className="w-12 h-12 text-[#0C9B91]" strokeWidth={1.5} />
        );
      default:
        return <Package className="w-12 h-12 text-[#0C9B91]" strokeWidth={1.5} />;
    }
  };

  return (
    <div
      className={`relative overflow-hidden aspect-[4/3] bg-gradient-to-br from-[#EDF7F6] via-[#F5FAFB] to-[#E6F1F5] flex flex-col items-center justify-center p-6 ${className}`}
    >
      <div className="w-20 h-20 rounded-2xl bg-white/90 border border-[#DCEAE9] flex items-center justify-center shadow-xs mb-3">
        {renderGraphic()}
      </div>
      <span className="font-mono-tabular text-[11px] text-[#5D7385] tracking-wider">
        {sku}
      </span>
    </div>
  );
};
