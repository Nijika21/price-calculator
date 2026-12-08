import { CALCULATOR_REGISTRY, type CalculatorId } from '../lib/calculators/registry';
import type { WorldDimension } from '../lib/world/oreDistribution';
import { McButton } from '../components/ui/McButton';
import { McSlot } from '../components/ui/McSlot';

interface TopBarProps {
  activeCalculatorId: CalculatorId;
  onSelectCalculator: (id: CalculatorId) => void;
  savedCount: number;
  dimension: WorldDimension;
  sfxEnabled: boolean;
  onOpenSaved: () => void;
  onCycleDimension: () => void;
  onToggleSfx: () => void;
  onHideUi: () => void;
  onOpenHelp: () => void;
}

const DIMENSION_META: Record<WorldDimension, { label: string; icon: string }> = {
  overworld: { label: 'Overworld', icon: '/textures/mc/grass_block_side_green.png' },
  nether: { label: 'Nether', icon: '/textures/mc/crimson_nylium_side.png' },
  end: { label: 'The End', icon: '/textures/mc/end_stone.png' },
};

export function TopBar({
  activeCalculatorId,
  onSelectCalculator,
  savedCount,
  dimension,
  sfxEnabled,
  onOpenSaved,
  onCycleDimension,
  onToggleSfx,
  onHideUi,
  onOpenHelp,
}: TopBarProps) {
  const dimMeta = DIMENSION_META[dimension];

  const cameraIcon = (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className="w-4 h-4"
    >
      <path
        fill="currentColor"
        d="M5 3h6v1h1v1h3v8H1V5h3V4h1V3zm1 2H5v1H2v6h12V6h-3V5h-1V4H6v1zm2 1h2v1h1v2h-1v1H6V9H5V7h1V6h2zm0 1H6v2h4V7H8z"
      />
    </svg>
  );

  return (
    <header className="no-print w-full bg-black/25 border-b-[3px] border-black/80">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <McSlot src="/textures/mc/crafting_table_front.png" size="md" />
            <div className="min-w-0">
              <h1 className="font-mc-display text-[15px] sm:text-[17px] font-bold text-white mc-shadow-dark leading-tight truncate">
                HitungFee · ganiworks
              </h1>
              <p className="text-[12px] text-[#e6e6e6] mc-shadow-dark truncate">
                Kalkulator Estimasi Harga Proyek Freelance
              </p>
            </div>
          </div>

          <div className="flex sm:hidden items-center gap-1.5 shrink-0">
            <McButton
              sfxEnabled={sfxEnabled}
              onClick={onHideUi}
              aria-label="Sembunyikan UI untuk lihat background penuh"
              title="Mode Kamera: Sembunyikan UI (F1)"
              className="h-[36px] w-[36px] !min-h-[36px] !min-w-[36px] !p-0 shrink-0"
            >
              {cameraIcon}
            </McButton>
            <McButton
              sfxEnabled={sfxEnabled}
              onClick={onOpenHelp}
              aria-label="Tentang & Panduan"
              title="Tentang & Panduan Perhitungan"
              className="h-[36px] w-[36px] !min-h-[36px] !min-w-[36px] !p-0 text-[13px] shrink-0"
            >
              ?
            </McButton>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
          {CALCULATOR_REGISTRY.length > 1
            ? CALCULATOR_REGISTRY.map((calc) => (
                <McButton
                  key={calc.id}
                  selected={calc.id === activeCalculatorId}
                  sfxEnabled={sfxEnabled}
                  onClick={() => onSelectCalculator(calc.id)}
                  className="text-[12px] px-2.5 sm:px-3 min-h-[38px]"
                >
                  {calc.name}
                </McButton>
              ))
            : null}

          <McButton
            sfxEnabled={sfxEnabled}
            onClick={onOpenSaved}
            className="flex-1 sm:flex-none h-[38px] !min-h-[38px] !gap-1.5 text-[11px] sm:text-[12px] !px-2 sm:!px-3 whitespace-nowrap"
          >
            <img src="/textures/mc/book.png" alt="" aria-hidden="true" className="w-4 h-4 px-art shrink-0" />
            <span className="sm:hidden">Arsip {savedCount}</span>
            <span className="hidden sm:inline">Tersimpan ({savedCount})</span>
          </McButton>

          <McButton
            sfxEnabled={sfxEnabled}
            onClick={onCycleDimension}
            className="flex-1 sm:flex-none h-[38px] !min-h-[38px] !gap-1.5 text-[11px] sm:text-[12px] !px-2 sm:!px-3 whitespace-nowrap"
            title="Ganti dimensi: Overworld / Nether / The End"
          >
            <img
              src={dimMeta.icon}
              alt=""
              aria-hidden="true"
              className="w-4 h-4 px-art border border-black shrink-0"
            />
            <span>{dimMeta.label}</span>
          </McButton>

          <McButton
            sfxEnabled={sfxEnabled}
            onClick={onToggleSfx}
            className="h-[38px] !min-h-[38px] text-[11px] sm:text-[12px] !px-2.5 whitespace-nowrap shrink-0"
            title="Aktifkan/nonaktifkan suara klik tombol"
          >
            <span className="sm:hidden">{sfxEnabled ? 'SFX' : 'Mute'}</span>
            <span className="hidden sm:inline">SFX: {sfxEnabled ? 'ON' : 'OFF'}</span>
          </McButton>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <McButton
              sfxEnabled={sfxEnabled}
              onClick={onHideUi}
              aria-label="Sembunyikan UI untuk lihat background penuh"
              title="Mode Kamera: Sembunyikan UI (F1)"
              className="h-[38px] w-[38px] !min-h-[38px] !min-w-[38px] !p-0 shrink-0"
            >
              {cameraIcon}
            </McButton>

            <McButton
              sfxEnabled={sfxEnabled}
              onClick={onOpenHelp}
              aria-label="Tentang & Panduan"
              title="Tentang & Panduan Perhitungan"
              className="h-[38px] w-[38px] !min-h-[38px] !min-w-[38px] !p-0 text-[13px] shrink-0"
            >
              ?
            </McButton>
          </div>
        </div>
      </div>
    </header>
  );
}
