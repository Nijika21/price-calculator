import { formatRupiah } from '../../lib/format/rupiah';
import { McButton } from '../ui/McButton';

interface MobileBottomBarProps {
  totalFee: number;
  sfxEnabled: boolean;
  onJumpToSummary: () => void;
  onCopyWa: () => void;
}

export function MobileBottomBar({
  totalFee,
  sfxEnabled,
  onJumpToSummary,
  onCopyWa,
}: MobileBottomBarProps) {
  return (
    <div className="no-print lg:hidden fixed inset-x-0 bottom-0 z-30 mc-panel !border-x-0 !border-b-0 px-3 py-2.5">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 min-w-0">
        <div className="min-w-0">
          <div className="text-[11px] text-[var(--mc-muted)] leading-none">Total Estimasi</div>
          <div className="font-mc-display text-[15px] font-bold text-[var(--mc-heading)] tabular-nums-mc truncate mt-0.5">
            {formatRupiah(totalFee)}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <McButton
            sfxEnabled={sfxEnabled}
            onClick={onJumpToSummary}
            className="text-[12px] px-2.5 min-h-[38px]"
          >
            Rincian
          </McButton>
          <McButton
            sfxEnabled={sfxEnabled}
            onClick={onCopyWa}
            className="text-[12px] px-3 min-h-[38px]"
          >
            Salin WA
          </McButton>
        </div>
      </div>
    </div>
  );
}
