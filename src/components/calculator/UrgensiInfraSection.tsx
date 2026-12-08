import type {
  HitungFeeBreakdown,
  HitungFeeInput,
  RevisionPolicy,
  UrgencyLevel,
} from '../../lib/calculators/types';
import { formatRupiah } from '../../lib/format/rupiah';
import { McButton } from '../ui/McButton';
import { McCheckbox } from '../ui/McCheckbox';
import { McNumberInput } from '../ui/McNumberInput';
import { McPanel } from '../ui/McPanel';

interface UrgensiInfraSectionProps {
  input: HitungFeeInput;
  breakdown: HitungFeeBreakdown;
  sfxEnabled: boolean;
  onChange: (patch: Partial<HitungFeeInput>) => void;
}

const URGENCY_OPTIONS: {
  value: UrgencyLevel;
  label: string;
  rate: string;
  icon: string;
}[] = [
  { value: 'normal', label: 'Normal', rate: '+0%', icon: '/textures/mc/torch.png' },
  {
    value: 'kejar_tayang',
    label: 'Kejar Tayang',
    rate: '+25%',
    icon: '/textures/mc/blaze_powder.png',
  },
  { value: 'asap', label: 'ASAP', rate: '+50%', icon: '/textures/mc/fire_charge.png' },
];

const REVISION_OPTIONS: RevisionPolicy[] = [1, 2, 3];

export function UrgensiInfraSection({
  input,
  breakdown,
  sfxEnabled,
  onChange,
}: UrgensiInfraSectionProps) {
  return (
    <McPanel
      title="5. Urgensi, Infrastruktur & Revisi"
      subtitle="Atur tenggat pengerjaan, kebutuhan server/domain, dan kuota revisi kontrak."
      iconSrc="/textures/mc/redstone_lamp_on.png"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-bold text-[var(--mc-heading)]">Tingkat Urgensi</h3>
            <span className="text-[12px] text-[var(--mc-muted)] tabular-nums-mc">
              {formatRupiah(breakdown.urgencyFee)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {URGENCY_OPTIONS.map((opt) => (
              <McButton
                key={opt.value}
                selected={input.urgency === opt.value}
                sfxEnabled={sfxEnabled}
                onClick={() => onChange({ urgency: opt.value })}
                className="w-full !justify-between sm:!flex-col sm:!items-center sm:!justify-center py-2.5"
              >
                <span className="flex items-center gap-2">
                  <img src={opt.icon} alt="" aria-hidden="true" className="w-5 h-5 px-art" />
                  <span>{opt.label}</span>
                </span>
                <span className="text-[11px] font-mc-body opacity-90">{opt.rate}</span>
              </McButton>
            ))}
          </div>
        </div>

        <div className="mc-divider" />

        <div className="space-y-2.5">
          <McCheckbox
            checked={input.needInfra}
            label="Termasuk Infrastruktur (VPS + Domain)"
            sublabel="VPS, domain, dan biaya setup awal"
            priceText={input.needInfra ? `+${formatRupiah(breakdown.infraFee)}` : undefined}
            iconSrc="/textures/mc/redstone_lamp_on.png"
            sfxEnabled={sfxEnabled}
            onChange={(checked) => onChange({ needInfra: checked })}
          />

          {input.needInfra ? (
            <div className="mc-subpanel p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="vps-price" className="block text-[12px] font-bold">
                  Biaya VPS / Hosting
                </label>
                <McNumberInput
                  id="vps-price"
                  prefix="Rp"
                  value={input.vpsPrice}
                  onChange={(val) => onChange({ vpsPrice: val })}
                  placeholder="250.000"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="domain-price" className="block text-[12px] font-bold">
                  Biaya Domain
                </label>
                <McNumberInput
                  id="domain-price"
                  prefix="Rp"
                  value={input.domainPrice}
                  onChange={(val) => onChange({ domainPrice: val })}
                  placeholder="200.000"
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="mc-divider" />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h3 className="text-[13px] font-bold text-[var(--mc-heading)]">Kebijakan Revisi</h3>
            <span className="text-[12px] text-[var(--mc-muted)]">
              Dicantumkan pada ringkasan penawaran
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {REVISION_OPTIONS.map((count) => (
              <McButton
                key={count}
                selected={input.revisionPolicy === count}
                sfxEnabled={sfxEnabled}
                onClick={() => onChange({ revisionPolicy: count })}
                className="w-full"
              >
                {count}x Revisi
              </McButton>
            ))}
          </div>
        </div>
      </div>
    </McPanel>
  );
}
