interface McSlotProps {
  src: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'w-8 h-8', img: 'w-5 h-5' },
  md: { box: 'w-10 h-10', img: 'w-6 h-6' },
  lg: { box: 'w-12 h-12', img: 'w-8 h-8' },
} as const;

export function McSlot({ src, alt = '', size = 'md', className = '' }: McSlotProps) {
  const s = SIZE_MAP[size];
  return (
    <span className={`mc-slot ${s.box} ${className}`}>
      <img src={src} alt={alt} aria-hidden={alt === ''} className={`${s.img} px-art`} />
    </span>
  );
}
