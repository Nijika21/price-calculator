import type { HitungFeeBreakdown, HitungFeeInput } from '../../lib/calculators/types';
import { formatRupiah } from '../../lib/format/rupiah';
import { McButton } from '../ui/McButton';
import { McNumberInput } from '../ui/McNumberInput';
import { McPanel } from '../ui/McPanel';
import { McSlot } from '../ui/McSlot';

interface LingkupTeknisSectionProps {
  input: HitungFeeInput;
  breakdown: HitungFeeBreakdown;
  sfxEnabled: boolean;
  onChange: (patch: Partial<HitungFeeInput>) => void;
}

interface CounterRowConfig {
  key: 'crudCount' | 'relationsCount' | 'librariesCount';
  label: string;
  rateLabel: string;
  iconSrc: string;
  subtotal: number;
}

export function LingkupTeknisSection({
  input,
  breakdown,
  sfxEnabled,
  onChange,
}: LingkupTeknisSectionProps) {
  const rows: CounterRowConfig[] = [
    {
      key: 'crudCount',
      label: 'Fitur CRUD',
      rateLabel: 'Rp 500.000 / modul',
      iconSrc: '/textures/mc/barrel_side.png',
      subtotal: breakdown.crudFee,
    },
    {
      key: 'relationsCount',
      label: 'Relasi Antar Tabel',
      rateLabel: 'Rp 50.000 / relasi',
      iconSrc: '/textures/mc/chain.png',
      subtotal: breakdown.relationsFee,
    },
    {
      key: 'librariesCount',
      label: 'Library Thirdparty',
      rateLabel: 'Rp 30.000 / library',
      iconSrc: '/textures/mc/bookshelf.png',
      subtotal: breakdown.librariesFee,
    },
  ];

  const sectionTotal = breakdown.crudFee + breakdown.relationsFee + breakdown.librariesFee;

  return (
    <McPanel
      title="2. Lingkup Teknis"
      subtitle="Jumlah modul data, relasi database, dan integrasi library pihak ketiga."
      iconSrc="/textures/mc/barrel_side.png"
      rightSlot={
        <span className="inline-block mc-subpanel px-2.5 py-1 text-[12px] font-bold tabular-nums-mc">
          {formatRupiah(sectionTotal)}
        </span>
      }
    >
      <div className="space-y-3">
        {rows.map((row) => {
          const count = input[row.key];
          return (
            <div
              key={row.key}
              className="mc-subpanel p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <McSlot src={row.iconSrc} size="md" />
                <div className="min-w-0">
                  <div className="text-[13px] font-bold leading-snug">{row.label}</div>
                  <div className="text-[12px] text-[var(--mc-muted)]">{row.rateLabel}</div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5">
                <span className="text-[13px] font-bold tabular-nums-mc whitespace-nowrap sm:min-w-[120px] sm:text-right">
                  {formatRupiah(row.subtotal)}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <McButton
                    square
                    sfxEnabled={sfxEnabled}
                    aria-label={`Kurangi ${row.label}`}
                    disabled={count <= 0}
                    onClick={() => onChange({ [row.key]: Math.max(0, count - 1) })}
                  >
                    -
                  </McButton>
                  <McNumberInput
                    ariaLabel={row.label}
                    align="center"
                    value={count}
                    onChange={(val) => onChange({ [row.key]: Math.min(999, val) })}
                    className="w-[68px] !px-1.5"
                  />
                  <McButton
                    square
                    sfxEnabled={sfxEnabled}
                    aria-label={`Tambah ${row.label}`}
                    onClick={() => onChange({ [row.key]: Math.min(999, count + 1) })}
                  >
                    +
                  </McButton>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </McPanel>
  );
}
