import { formatThousands, parseNumericInput } from '../../lib/format/rupiah';

interface McNumberInputProps {
  id?: string;
  value: number;
  onChange: (next: number) => void;
  prefix?: string;
  placeholder?: string;
  ariaLabel?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export function McNumberInput({
  id,
  value,
  onChange,
  prefix,
  placeholder = '0',
  ariaLabel,
  align = 'left',
  className = '',
}: McNumberInputProps) {
  const displayValue = value > 0 ? formatThousands(value) : '';
  const alignClass =
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';

  return (
    <div className={`mc-editbox min-h-[42px] px-3 gap-2 ${className}`}>
      {prefix ? (
        <span className="text-[14px] font-bold text-[var(--mc-input-prefix)] select-none shrink-0">
          {prefix}
        </span>
      ) : null}
      <input
        id={id}
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        value={displayValue}
        placeholder={placeholder}
        onChange={(e) => onChange(parseNumericInput(e.target.value))}
        className={`py-1.5 ${alignClass}`}
      />
    </div>
  );
}
