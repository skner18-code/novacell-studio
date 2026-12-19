import { NeonColor, ElementStyle } from '../types';

export const neonColorMap: Record<
  NeonColor,
  {
    name: string;
    text: string;
    bg: string;
    border: string;
    glow: string;
    hex: string;
    subtleBg: string;
  }
> = {
  cyan: {
    name: 'Cyber Cyan',
    text: 'text-[#00f5d4]',
    bg: 'bg-[#00f5d4]',
    border: 'border-[#00f5d4]/40',
    glow: 'rgba(0, 245, 212, 0.45)',
    hex: '#00f5d4',
    subtleBg: 'bg-[#00f5d4]/10',
  },
  violet: {
    name: 'Nova Violet',
    text: 'text-[#c084fc]',
    bg: 'bg-[#a855f7]',
    border: 'border-[#a855f7]/40',
    glow: 'rgba(168, 85, 247, 0.45)',
    hex: '#a855f7',
    subtleBg: 'bg-[#a855f7]/10',
  },
  rose: {
    name: 'Plasma Rose',
    text: 'text-[#fb7185]',
    bg: 'bg-[#f43f5e]',
    border: 'border-[#f43f5e]/40',
    glow: 'rgba(244, 63, 94, 0.45)',
    hex: '#f43f5e',
    subtleBg: 'bg-[#f43f5e]/10',
  },
  emerald: {
    name: 'Phosphor Mint',
    text: 'text-[#34d399]',
    bg: 'bg-[#10b981]',
    border: 'border-[#10b981]/40',
    glow: 'rgba(16, 185, 129, 0.45)',
    hex: '#10b981',
    subtleBg: 'bg-[#10b981]/10',
  },
  amber: {
    name: 'Solar Gold',
    text: 'text-[#fbbf24]',
    bg: 'bg-[#f59e0b]',
    border: 'border-[#f59e0b]/40',
    glow: 'rgba(245, 158, 11, 0.45)',
    hex: '#f59e0b',
    subtleBg: 'bg-[#f59e0b]/10',
  },
};

export function getElementContainerStyle(style: ElementStyle): React.CSSProperties {
  const neon = neonColorMap[style.neonColor] || neonColorMap.cyan;
  const glowRadius = Math.round((style.glowIntensity / 100) * 30);
  const opacity = style.glassOpacity / 100;

  return {
    backgroundColor: `rgba(9, 14, 28, ${opacity})`,
    borderColor: `${neon.hex}50`,
    boxShadow:
      style.glowIntensity > 5
        ? `0 0 ${glowRadius}px -5px ${neon.glow}, inset 0 0 ${Math.round(glowRadius / 2)}px -10px ${neon.glow}`
        : 'none',
  };
}

export function getBorderRadiusClass(radius: ElementStyle['borderRadius']): string {
  switch (radius) {
    case 'none':
      return 'rounded-none';
    case 'md':
      return 'rounded-md';
    case 'xl':
      return 'rounded-xl';
    case '2xl':
      return 'rounded-2xl';
    case 'full':
      return 'rounded-full';
    default:
      return 'rounded-xl';
  }
}

export function getPaddingClass(padding: ElementStyle['padding']): string {
  switch (padding) {
    case 'compact':
      return 'p-4 sm:p-5';
    case 'normal':
      return 'p-6 sm:p-8';
    case 'relaxed':
      return 'p-8 sm:p-12';
    default:
      return 'p-6 sm:p-8';
  }
}
