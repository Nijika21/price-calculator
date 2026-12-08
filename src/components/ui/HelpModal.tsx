import { useEffect } from 'react';
import { McButton } from './McButton';
import { McSlot } from './McSlot';

interface HelpModalProps {
  open: boolean;
  sfxEnabled: boolean;
  onClose: () => void;
}

export function HelpModal({ open, sfxEnabled, onClose }: HelpModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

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
        aria-label="Informasi & Panduan HitungFee"
        className="mc-panel w-full max-w-xl max-h-[85vh] flex flex-col p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <McSlot src="/textures/mc/writable_book.png" size="sm" />
            <div className="min-w-0">
              <h2 className="mc-heading text-[15px] font-bold truncate">
                Tentang & Panduan HitungFee
              </h2>
              <p className="text-[12px] text-[var(--mc-muted)]">
                Informasi metode perhitungan dan penggunaan.
              </p>
            </div>
          </div>
          <McButton sfxEnabled={sfxEnabled} onClick={onClose} className="text-[12px] px-3">
            Tutup
          </McButton>
        </div>

        <div className="mc-divider mb-3" />

        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-[13px] leading-relaxed">
          <section className="mc-subpanel p-3.5 space-y-1.5">
            <h3 className="mc-heading text-[13px] font-bold">Apa itu HitungFee?</h3>
            <p className="text-[var(--mc-text)]">
              <strong>HitungFee</strong> adalah kalkulator estimasi harga proyek freelance (web &amp;
              mobile) yang dirancang agar penentuan tarif lebih objektif, cepat, dan siap dibagikan
              sebagai ringkasan WhatsApp maupun dokumen PDF.
            </p>
          </section>

          <section className="mc-subpanel p-3.5 space-y-2">
            <h3 className="mc-heading text-[13px] font-bold">Alasan &amp; Dasar Perhitungan</h3>
            <ul className="space-y-2 list-disc pl-4 text-[var(--mc-text)]">
              <li>
                <strong>Basis Harga (Batas Bawah / Floor):</strong> Dihitung dari Gaji Terakhir ÷ 2
                (jika pernah bekerja) atau Harga Laptop ÷ 3 (maksimal Rp 3.500.000). Nilai ini hanya
                berlaku sebagai batas minimum agar proyek berskala kecil tetap layak dikerjakan, dan
                tidak menambah biaya jika subtotal fitur sudah melampauinya.
              </li>
              <li>
                <strong>Komponen Lingkup:</strong> Menjumlahkan modul CRUD (Rp 500rb/modul), Relasi
                Tabel (Rp 50rb), Library Thirdparty (Rp 30rb), Login (Manual 700rb; Google/Apple/FB
                masing-masing 300rb), Frontend (1jt / 2jt / 3jt), Platform (Web 0 / Mobile 1,5jt /
                Web+Mobile 2,5jt), serta Fitur Tambahan.
              </li>
              <li>
                <strong>Publish App Store:</strong> Mengikuti biaya tahunan Apple Developer ($99 ×
                kurs USD ke IDR terkini × 1,25) yang diambil otomatis dan bisa disesuaikan manual
                saat offline.
              </li>
              <li>
                <strong>Overhead (10%) &amp; Urgensi:</strong> Overhead 10% menutup biaya koordinasi,
                testing, dan manajemen proyek. Urgensi menambah +25% (Kejar Tayang) atau +50% (ASAP)
                atas subtotal + overhead.
              </li>
              <li>
                <strong>Infrastruktur &amp; Revisi:</strong> Biaya VPS, Domain, dan setup awal (Rp
                100rb) dihitung terpisah di luar floor. Kuota revisi (1x/2x/3x) tidak mengubah total
                harga dan berfungsi sebagai catatan penawaran; revisi di luar kuota disarankan 5%
                dari total (dibulatkan ke kelipatan Rp 10.000).
              </li>
              <li>
                <strong>Angka Turunan:</strong> Harga Net (90%), Saran DP (50%), dan Saran
                Maintenance Bulanan (10%) dari total estimasi.
              </li>
            </ul>
          </section>

          <section className="mc-subpanel p-3.5 space-y-1.5">
            <h3 className="mc-heading text-[13px] font-bold">Privasi, Offline &amp; Dimensi</h3>
            <p className="text-[var(--mc-text)]">
              Seluruh data estimasi disimpan lokal di browser (<code>localStorage</code>) tanpa
              dikirim ke server mana pun, dapat dipakai offline sebagai PWA, dan mendukung backup
              Export/Import JSON. Tombol dimensi di header mengganti tema latar (Overworld, Nether,
              dan The End).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
