import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { playJavaClick } from '../../lib/audio/javaClick';

interface McButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  square?: boolean;
  sfxEnabled?: boolean;
  children: ReactNode;
}

export function McButton({
  selected = false,
  square = false,
  sfxEnabled = false,
  className = '',
  onClick,
  children,
  type = 'button',
  ...rest
}: McButtonProps) {
  return (
    <button
      type={type}
      data-selected={selected ? 'true' : 'false'}
      className={`mc-btn ${square ? 'mc-btn-square' : ''} ${className}`}
      onClick={(e) => {
        playJavaClick(sfxEnabled);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
