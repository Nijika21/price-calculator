import { playJavaClick } from '../../lib/audio/javaClick';

interface McCheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  sublabel?: string;
  priceText?: string;
  iconSrc?: string;
  sfxEnabled?: boolean;
  className?: string;
}

export function McCheckbox({
  checked,
  onChange,
  label,
  sublabel,
  priceText,
  iconSrc,
  sfxEnabled = false,
  className = '',
}: McCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      data-checked={checked ? 'true' : 'false'}
      onClick={() => {
        playJavaClick(sfxEnabled);
        onChange(!checked);
      }}
      className={`mc-check-row ${className}`}
    >
      <img
        src={checked ? '/textures/mc/checkbox_selected.png' : '/textures/mc/checkbox.png'}
        alt=""
        aria-hidden="true"
        className="w-5 h-5 px-art shrink-0"
      />
      {iconSrc ? (
        <span className="mc-slot w-8 h-8">
          <img src={iconSrc} alt="" aria-hidden="true" className="w-5 h-5 px-art" />
        </span>
      ) : null}
      <span className="flex-1 min-w-0">
        <span className="block text-[13px] font-bold leading-snug truncate">{label}</span>
        {sublabel ? (
          <span className="block text-[12px] opacity-80 leading-snug truncate">{sublabel}</span>
        ) : null}
      </span>
      {priceText ? (
        <span className="text-[12px] font-bold tabular-nums-mc shrink-0 opacity-90">
          {priceText}
        </span>
      ) : null}
    </button>
  );
}
