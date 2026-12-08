import type {
  AddonOptions,
  HitungFeeBreakdown,
  HitungFeeInput,
} from '../../lib/calculators/types';
import type { UsdRateState } from '../../lib/currency/usdRateProvider';
import { formatRupiah } from '../../lib/format/rupiah';
import { McButton } from '../ui/McButton';
import { McCheckbox } from '../ui/McCheckbox';
import { McNumberInput } from '../ui/McNumberInput';
import { McPanel } from '../ui/McPanel';

interface AddonsSectionProps {
  input: HitungFeeInput;
  breakdown: HitungFeeBreakdown;
  usdRateState: UsdRateState;
  isRefreshingRate: boolean;
  sfxEnabled: boolean;
  onChange: (patch: Partial<HitungFeeInput>) => void;
  onManualRateChange: (rate: number) => void;
  onRefreshRate: () => void;
}

interface AddonMeta {
  key: keyof AddonOptions;
  label: string;
  sublabel: string;
  priceText?: string;
  iconSrc: string;
}

const ADDON_ITEMS: AddonMeta[] = [
  {
    key: 'payment',
    label: 'Payment Gateway',
    sublabel: 'Checkout, QRIS, webhook',
    priceText: '+Rp 2.500.000',
    iconSrc: '/textures/mc/gold_ingot.png',
  },
  {
    key: 'realtime',
    label: 'Realtime / WebSocket',
    sublabel: 'Chat, live tracking, sync',
    priceText: '+Rp 1.000.000',
    iconSrc: '/textures/mc/redstone.png',
  },
  {
    key: 'cronQueue',
    label: 'Cron / Queue',
    sublabel: 'Task terjadwal & worker',
    priceText: '+Rp 500.000',
    iconSrc: '/textures/mc/clock.png',
  },
  {
    key: 'exportImport',
    label: 'Export / Import',
    sublabel: 'PDF, Excel, CSV batch',
    priceText: '+Rp 300.000',
    iconSrc: '/textures/mc/hopper.png',
  },
  {
    key: 'multiLang',
    label: 'Multi-Bahasa',
    sublabel: 'Dukungan i18n (ID/EN)',
    priceText: '+Rp 500.000',
    iconSrc: '/textures/mc/writable_book.png',
  },
  {
    key: 'pushNotif',
    label: 'Push Notification',
    sublabel: 'Notifikasi perangkat / web',
    priceText: '+Rp 500.000',
    iconSrc: '/textures/mc/bell.png',
  },
  {
    key: 'playStore',
    label: 'Publish Play Store',
    sublabel: 'Build & rilis Android',
    priceText: '+Rp 560.000',
    iconSrc: '/textures/mc/diamond.png',
  },
  {
    key: 'appStore',
    label: 'Publish App Store',
    sublabel: 'Rilis iOS & biaya Apple Dev',
    iconSrc: '/textures/mc/golden_apple.png',
  },
];

const SOURCE_LABEL: Record<UsdRateState['source'], string> = {
  live: 'Kurs live',
  cache: 'Cache lokal',
  manual: 'Input manual',
  fallback: 'Default offline',
};

export function AddonsSection({
  input,
  breakdown,
  usdRateState,
  isRefreshingRate,
  sfxEnabled,
  onChange,
  onManualRateChange,
  onRefreshRate,
}: AddonsSectionProps) {
  const estimatedAppStore = Math.round(99 * usdRateState.rate * 1.25);

  return (
    <McPanel
      title="4. Fitur Tambahan"
      subtitle="Centang modul tambahan yang masuk dalam lingkup proyek."
      iconSrc="/textures/mc/redstone.png"
      rightSlot={
        <span className="inline-block mc-subpanel px-2.5 py-1 text-[12px] font-bold tabular-nums-mc">
          {formatRupiah(breakdown.addonsFee)}
        </span>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ADDON_ITEMS.map((item) => {
            const priceLabel =
              item.key === 'appStore' ? `+${formatRupiah(estimatedAppStore)}` : item.priceText;
            return (
              <McCheckbox
                key={item.key}
                checked={input.addons[item.key]}
                label={item.label}
                sublabel={item.sublabel}
                priceText={priceLabel}
                iconSrc={item.iconSrc}
                sfxEnabled={sfxEnabled}
                onChange={(checked) =>
                  onChange({
                    addons: {
                      ...input.addons,
                      [item.key]: checked,
                    },
                  })
                }
              />
            );
          })}
        </div>

        {input.addons.appStore ? (
          <div className="mc-subpanel p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[13px] font-bold">Kurs USD ke IDR (App Store)</div>
                <div className="text-[12px] text-[var(--mc-muted)]">
                  Sumber: {SOURCE_LABEL[usdRateState.source]}
                  {usdRateState.updatedAt
                    ? ` · ${new Date(usdRateState.updatedAt).toLocaleDateString('id-ID')}`
                    : ''}
                </div>
              </div>
              <McButton
                sfxEnabled={sfxEnabled}
                disabled={isRefreshingRate}
                onClick={onRefreshRate}
                className="text-[12px] py-1.5 px-3 min-h-[36px]"
              >
                {isRefreshingRate ? 'Memuat...' : 'Perbarui Kurs'}
              </McButton>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
              <McNumberInput
                prefix="1 USD = Rp"
                ariaLabel="Kurs USD ke IDR"
                value={usdRateState.rate}
                onChange={onManualRateChange}
              />
              <div className="text-[12px] tabular-nums-mc text-[var(--mc-muted)] sm:text-right">
                Estimasi App Store:{' '}
                <strong className="text-[var(--mc-text)]">{formatRupiah(breakdown.appStoreFee)}</strong>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </McPanel>
  );
}
