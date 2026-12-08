import type { HitungFeeInput } from '../../lib/calculators/types';
import { McButton } from '../ui/McButton';
import { McNumberInput } from '../ui/McNumberInput';
import { McPanel } from '../ui/McPanel';

interface BasisHargaSectionProps {
  input: HitungFeeInput;
  sfxEnabled: boolean;
  onChange: (patch: Partial<HitungFeeInput>) => void;
}

export function BasisHargaSection({ input, sfxEnabled, onChange }: BasisHargaSectionProps) {
  return (
    <McPanel
      title="1. Pengalaman & Basis Harga"
      subtitle="Digunakan sebagai acuan standar nilai pengerjaan."
      iconSrc="/textures/mc/anvil.png"
    >
      <div className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <McButton
            selected={!input.workedBefore}
            sfxEnabled={sfxEnabled}
            onClick={() => onChange({ workedBefore: false })}
            className="w-full"
          >
            Belum Pernah Kerja
          </McButton>
          <McButton
            selected={input.workedBefore}
            sfxEnabled={sfxEnabled}
            onClick={() => onChange({ workedBefore: true })}
            className="w-full"
          >
            Pernah Kerja
          </McButton>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="basis-nominal"
            className="block text-[13px] font-bold text-[var(--mc-heading)]"
          >
            {input.workedBefore ? 'Gaji Terakhir per Bulan' : 'Harga Laptop Kerja'}
          </label>
          <McNumberInput
            id="basis-nominal"
            prefix="Rp"
            value={input.workedBefore ? input.lastSalary : input.laptopPrice}
            onChange={(val) =>
              onChange(input.workedBefore ? { lastSalary: val } : { laptopPrice: val })
            }
            placeholder="11.000.000"
          />
        </div>
      </div>
    </McPanel>
  );
}
