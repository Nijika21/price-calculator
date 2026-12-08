import type {
  FrontendComplexity,
  HitungFeeBreakdown,
  HitungFeeInput,
  LoginOptions,
  PlatformType,
} from '../../lib/calculators/types';
import { formatRupiah } from '../../lib/format/rupiah';
import { McButton } from '../ui/McButton';
import { McCheckbox } from '../ui/McCheckbox';
import { McPanel } from '../ui/McPanel';

interface AuthPlatformSectionProps {
  input: HitungFeeInput;
  breakdown: HitungFeeBreakdown;
  sfxEnabled: boolean;
  onChange: (patch: Partial<HitungFeeInput>) => void;
}

const LOGIN_ITEMS: { key: keyof LoginOptions; label: string; price: string }[] = [
  { key: 'manual', label: 'Login Manual', price: '+Rp 700.000' },
  { key: 'google', label: 'Login Google', price: '+Rp 300.000' },
  { key: 'apple', label: 'Login Apple', price: '+Rp 300.000' },
  { key: 'facebook', label: 'Login Facebook', price: '+Rp 300.000' },
];

const FRONTEND_ITEMS: {
  value: FrontendComplexity;
  label: string;
  price: string;
  icon: string;
}[] = [
  {
    value: 'mudah',
    label: 'Mudah',
    price: 'Rp 1.000.000',
    icon: '/textures/mc/wooden_pickaxe.png',
  },
  {
    value: 'sedang',
    label: 'Sedang',
    price: 'Rp 2.000.000',
    icon: '/textures/mc/iron_pickaxe.png',
  },
  {
    value: 'rumit',
    label: 'Rumit',
    price: 'Rp 3.000.000',
    icon: '/textures/mc/diamond_pickaxe.png',
  },
];

const PLATFORM_ITEMS: {
  value: PlatformType;
  label: string;
  price: string;
  icon: string;
}[] = [
  {
    value: 'website',
    label: 'Website',
    price: 'Rp 0',
    icon: '/textures/mc/filled_map.png',
  },
  {
    value: 'mobile',
    label: 'Mobile Only',
    price: '+Rp 1.500.000',
    icon: '/textures/mc/compass.png',
  },
  {
    value: 'web_mobile',
    label: 'Web + Mobile',
    price: '+Rp 2.500.000',
    icon: '/textures/mc/recovery_compass.png',
  },
];

export function AuthPlatformSection({
  input,
  breakdown,
  sfxEnabled,
  onChange,
}: AuthPlatformSectionProps) {
  const sectionTotal = breakdown.loginFee + breakdown.frontendFee + breakdown.platformFee;

  return (
    <McPanel
      title="3. Autentikasi, Frontend & Platform"
      subtitle="Pilih metode login (bisa kombinasi), tingkat kerumitan antarmuka, dan target platform."
      iconSrc="/textures/mc/iron_pickaxe.png"
      rightSlot={
        <span className="inline-block mc-subpanel px-2.5 py-1 text-[12px] font-bold tabular-nums-mc">
          {formatRupiah(sectionTotal)}
        </span>
      }
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-bold text-[var(--mc-heading)]">Fitur Login</h3>
            <span className="text-[12px] text-[var(--mc-muted)] tabular-nums-mc">
              {formatRupiah(breakdown.loginFee)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {LOGIN_ITEMS.map((item) => (
              <McCheckbox
                key={item.key}
                checked={input.logins[item.key]}
                label={item.label}
                priceText={item.price}
                sfxEnabled={sfxEnabled}
                onChange={(checked) =>
                  onChange({
                    logins: {
                      ...input.logins,
                      [item.key]: checked,
                    },
                  })
                }
              />
            ))}
          </div>
        </div>

        <div className="mc-divider" />

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-bold text-[var(--mc-heading)]">
              Kompleksitas Frontend
            </h3>
            <span className="text-[12px] text-[var(--mc-muted)] tabular-nums-mc">
              {formatRupiah(breakdown.frontendFee)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {FRONTEND_ITEMS.map((item) => (
              <McButton
                key={item.value}
                selected={input.frontend === item.value}
                sfxEnabled={sfxEnabled}
                onClick={() => onChange({ frontend: item.value })}
                className="w-full !justify-between sm:!flex-col sm:!items-center sm:!justify-center py-2.5"
              >
                <span className="flex items-center gap-2">
                  <img src={item.icon} alt="" aria-hidden="true" className="w-5 h-5 px-art" />
                  <span>{item.label}</span>
                </span>
                <span className="text-[11px] font-mc-body opacity-90 tabular-nums-mc">
                  {item.price}
                </span>
              </McButton>
            ))}
          </div>
        </div>

        <div className="mc-divider" />

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-bold text-[var(--mc-heading)]">Target Platform</h3>
            <span className="text-[12px] text-[var(--mc-muted)] tabular-nums-mc">
              {formatRupiah(breakdown.platformFee)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PLATFORM_ITEMS.map((item) => (
              <McButton
                key={item.value}
                selected={input.platform === item.value}
                sfxEnabled={sfxEnabled}
                onClick={() => onChange({ platform: item.value })}
                className="w-full !justify-between sm:!flex-col sm:!items-center sm:!justify-center py-2.5"
              >
                <span className="flex items-center gap-2">
                  <img src={item.icon} alt="" aria-hidden="true" className="w-5 h-5 px-art" />
                  <span>{item.label}</span>
                </span>
                <span className="text-[11px] font-mc-body opacity-90 tabular-nums-mc">
                  {item.price}
                </span>
              </McButton>
            ))}
          </div>
        </div>
      </div>
    </McPanel>
  );
}
