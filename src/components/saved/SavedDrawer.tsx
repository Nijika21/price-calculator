import { useRef } from 'react';
import type { SavedCalculation } from '../../lib/storage/savedCalculations';
import { formatRupiah } from '../../lib/format/rupiah';
import { McButton } from '../ui/McButton';
import { McSlot } from '../ui/McSlot';

interface SavedDrawerProps {
  open: boolean;
  items: SavedCalculation[];
  sfxEnabled: boolean;
  onClose: () => void;
  onLoad: (item: SavedCalculation) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: () => void;
  onImport: (rawJson: string) => void;
}

export function SavedDrawer({
  open,
  items,
  sfxEnabled,
  onClose,
  onLoad,
  onDuplicate,
  onDelete,
  onExport,
  onImport,
}: SavedDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Kalkulasi Tersimpan"
        className="mc-panel w-full max-w-xl max-h-[85vh] flex flex-col p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <McSlot src="/textures/mc/book.png" size="sm" />
            <div className="min-w-0">
              <h2 className="mc-heading text-[15px] font-bold truncate">
                Kalkulasi Tersimpan ({items.length})
              </h2>
              <p className="text-[12px] text-[var(--mc-muted)]">
                Disimpan lokal di browser ini.
              </p>
            </div>
          </div>
          <McButton sfxEnabled={sfxEnabled} onClick={onClose} className="text-[12px] px-3">
            Tutup
          </McButton>
        </div>

        <div className="mc-divider mb-3" />

        <div className="grid grid-cols-2 gap-2 mb-3">
          <McButton
            sfxEnabled={sfxEnabled}
            disabled={items.length === 0}
            onClick={onExport}
            className="w-full text-[12px]"
          >
            Export JSON
          </McButton>
          <McButton
            sfxEnabled={sfxEnabled}
            onClick={() => fileInputRef.current?.click()}
            className="w-full text-[12px]"
          >
            Import JSON
          </McButton>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  onImport(reader.result);
                }
              };
              reader.readAsText(file);
              e.target.value = '';
            }}
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5 min-h-[120px]">
          {items.length === 0 ? (
            <div className="mc-subpanel p-6 text-center text-[13px] text-[var(--mc-muted)]">
              Belum ada estimasi tersimpan. Klik tombol <strong>Simpan</strong> di panel Ringkasan
              Biaya untuk menyimpan estimasi proyek.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="mc-subpanel p-3 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold truncate">{item.label}</div>
                    <div className="text-[11px] text-[var(--mc-muted)]">
                      {new Date(item.savedAt).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}{' '}
                      · {item.input.crudCount} CRUD
                    </div>
                  </div>
                  <div className="font-mc-display text-[14px] font-bold tabular-nums-mc">
                    {formatRupiah(item.breakdown.totalFee)}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <McButton
                    sfxEnabled={sfxEnabled}
                    onClick={() => onLoad(item)}
                    className="w-full text-[12px] py-1.5 min-h-[34px]"
                  >
                    Muat
                  </McButton>
                  <McButton
                    sfxEnabled={sfxEnabled}
                    onClick={() => onDuplicate(item.id)}
                    className="w-full text-[12px] py-1.5 min-h-[34px]"
                  >
                    Duplikat
                  </McButton>
                  <McButton
                    sfxEnabled={sfxEnabled}
                    onClick={() => onDelete(item.id)}
                    className="w-full text-[12px] py-1.5 min-h-[34px]"
                  >
                    Hapus
                  </McButton>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
