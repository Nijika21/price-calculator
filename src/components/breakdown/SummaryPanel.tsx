import type { HitungFeeBreakdown, HitungFeeInput } from '../../lib/calculators/types';
import type { CopyMode } from '../../lib/format/whatsapp';
import { formatRupiah } from '../../lib/format/rupiah';
import { McButton } from '../ui/McButton';
import { McPanel } from '../ui/McPanel';
import { McSlot } from '../ui/McSlot';

interface SummaryPanelProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  input: HitungFeeInput;
  breakdown: HitungFeeBreakdown;
  copyMode: CopyMode;
  onCopyModeChange: (mode: CopyMode) => void;
  sfxEnabled: boolean;
  onCopyWa: () => void;
  onSave: () => void;
  onPrint: () => void;
  onReset: () => void;
}

export function SummaryPanel({
  projectName,
  onProjectNameChange,
  input,
  breakdown,
  copyMode,
  onCopyModeChange,
  sfxEnabled,
  onCopyWa,
  onSave,
  onPrint,
  onReset,
}: SummaryPanelProps) {
  return (
    <div id="ringkasan-biaya" className="scroll-mt-20">
      <McPanel
        title="Ringkasan Biaya"
        subtitle="Diperbarui otomatis setiap perubahan input."
        iconSrc="/textures/mc/emerald.png"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="project-name"
              className="block text-[12px] font-bold text-[var(--mc-heading)]"
            >
              Nama Proyek / Klien (Opsional)
            </label>
            <div className="mc-editbox min-h-[40px] px-3">
              <input
                id="project-name"
                type="text"
                value={projectName}
                onChange={(e) => onProjectNameChange(e.target.value)}
                placeholder="Contoh: Sistem Inventori PT Maju"
                className="py-1.5"
              />
            </div>
          </div>

          <div className="mc-lore-surface p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-[#b7b3c4]">
                  Total Estimasi Fee
                </div>
                <div className="font-mc-display text-[22px] sm:text-[26px] font-bold text-[#ffffa0] tabular-nums-mc leading-tight mt-1 break-words mc-shadow-dark">
                  {formatRupiah(breakdown.totalFee)}
                </div>
              </div>
              <McSlot src="/textures/mc/emerald.png" size="md" />
            </div>

            {breakdown.isFloorActive ? (
              <div className="text-[12px] px-2.5 py-1.5 bg-[#2a2315] border border-[#8a6d2b] text-[#f5d580]">
                Menggunakan standar tarif minimum
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-white/5 border border-white/10 p-2.5 min-w-0">
                <div className="text-[11px] text-[#b7b3c4]">Harga Net (90%)</div>
                <div className="text-[13px] sm:text-[14px] font-bold text-[#8be68b] tabular-nums-mc mt-0.5 truncate">
                  {formatRupiah(breakdown.hargaNet)}
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 p-2.5 min-w-0">
                <div className="text-[11px] text-[#b7b3c4]">Saran DP (50%)</div>
                <div className="text-[13px] sm:text-[14px] font-bold text-[#8ce0ff] tabular-nums-mc mt-0.5 truncate">
                  {formatRupiah(breakdown.saranDP)}
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 p-2.5 min-w-0">
                <div className="text-[11px] text-[#b7b3c4]">Maintenance (10%)</div>
                <div className="text-[13px] sm:text-[14px] font-bold text-[#f0eff4] tabular-nums-mc mt-0.5 truncate">
                  {formatRupiah(breakdown.saranMaintenance)}
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 p-2.5 min-w-0">
                <div className="text-[11px] text-[#b7b3c4]">Revisi Luar Kuota</div>
                <div className="text-[13px] sm:text-[14px] font-bold text-[#ffd27d] tabular-nums-mc mt-0.5 truncate">
                  {formatRupiah(breakdown.biayaRevisiLuarKuota)}
                </div>
              </div>
            </div>
          </div>

          <div className="mc-subpanel p-3.5 space-y-2 text-[13px] tabular-nums-mc">
            <div className="flex justify-between items-baseline gap-2">
              <span className="text-[var(--mc-muted)]">Komponen Fitur (S)</span>
              <span className="font-bold text-right shrink-0">
                {formatRupiah(breakdown.componentsSubtotal)}
              </span>
            </div>
            <div className="flex justify-between items-baseline gap-2">
              <span className="text-[var(--mc-muted)]">Overhead (10%)</span>
              <span className="font-bold text-right shrink-0">
                {formatRupiah(breakdown.overhead)}
              </span>
            </div>
            <div className="flex justify-between items-baseline gap-2">
              <span className="text-[var(--mc-muted)]">
                Urgensi ({input.urgency === 'normal' ? '0%' : input.urgency === 'kejar_tayang' ? '+25%' : '+50%'})
              </span>
              <span className="font-bold text-right shrink-0">
                {formatRupiah(breakdown.urgencyFee)}
              </span>
            </div>
            {breakdown.infraFee > 0 ? (
              <div className="flex justify-between items-baseline gap-2">
                <span className="text-[var(--mc-muted)]">Infrastruktur + Setup</span>
                <span className="font-bold text-right shrink-0">
                  {formatRupiah(breakdown.infraFee)}
                </span>
              </div>
            ) : null}
            <div className="mc-divider my-1" />
            <div className="flex justify-between items-baseline gap-2 text-[12px]">
              <span className="text-[var(--mc-muted)] shrink-0">Kebijakan Revisi</span>
              <span className="text-right">{input.revisionPolicy}x revisi</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[12px] font-bold text-[var(--mc-heading)]">
              Format Teks WhatsApp
            </div>
            <div className="grid grid-cols-2 gap-2">
              <McButton
                selected={copyMode === 'client'}
                sfxEnabled={sfxEnabled}
                onClick={() => onCopyModeChange('client')}
                className="w-full h-[42px] !px-2 text-[11px] sm:text-[12px] whitespace-nowrap"
              >
                Mode Klien
              </McButton>
              <McButton
                selected={copyMode === 'internal'}
                sfxEnabled={sfxEnabled}
                onClick={() => onCopyModeChange('internal')}
                className="w-full h-[42px] !px-2 text-[11px] sm:text-[12px] whitespace-nowrap"
              >
                Mode Internal
              </McButton>
            </div>
          </div>

          <div className="space-y-2">
            <McButton
              sfxEnabled={sfxEnabled}
              onClick={onCopyWa}
              className="w-full h-[44px] text-[13px] whitespace-nowrap"
            >
              Salin Ringkasan WA
            </McButton>
            <div className="grid grid-cols-3 gap-2">
              <McButton
                sfxEnabled={sfxEnabled}
                onClick={onSave}
                className="w-full h-[42px] !px-1.5 text-[11px] sm:text-[12px] whitespace-nowrap"
              >
                Simpan
              </McButton>
              <McButton
                sfxEnabled={sfxEnabled}
                onClick={onPrint}
                className="w-full h-[42px] !px-1.5 text-[11px] sm:text-[12px] whitespace-nowrap"
              >
                <span className="sm:hidden">PDF</span>
                <span className="hidden sm:inline">Cetak / PDF</span>
              </McButton>
              <McButton
                sfxEnabled={sfxEnabled}
                onClick={onReset}
                className="w-full h-[42px] !px-1.5 text-[11px] sm:text-[12px] whitespace-nowrap"
              >
                Reset
              </McButton>
            </div>
          </div>
        </div>
      </McPanel>
    </div>
  );
}
