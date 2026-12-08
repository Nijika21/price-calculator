import type { HitungFeeBreakdown, HitungFeeInput } from '../calculators/types';
import { formatRupiah } from './rupiah';

export type CopyMode = 'client' | 'internal';

export const PLATFORM_LABEL = {
  website: 'Website',
  mobile: 'Mobile App',
  web_mobile: 'Website + Mobile App',
} as const;

export const FRONTEND_LABEL = {
  mudah: 'Mudah',
  sedang: 'Sedang',
  rumit: 'Rumit',
} as const;

export const URGENCY_LABEL = {
  normal: 'Normal',
  kejar_tayang: 'Kejar Tayang (+25%)',
  asap: 'ASAP (+50%)',
} as const;

export function getActiveLoginLabels(input: HitungFeeInput): string[] {
  const list: string[] = [];
  if (input.logins.manual) list.push('Manual');
  if (input.logins.google) list.push('Google');
  if (input.logins.apple) list.push('Apple');
  if (input.logins.facebook) list.push('Facebook');
  return list;
}

export function getActiveAddonLabels(input: HitungFeeInput): string[] {
  const list: string[] = [];
  if (input.addons.payment) list.push('Payment Gateway');
  if (input.addons.realtime) list.push('Realtime / WebSocket');
  if (input.addons.cronQueue) list.push('Cron / Queue');
  if (input.addons.exportImport) list.push('Export / Import');
  if (input.addons.multiLang) list.push('Multi-Bahasa');
  if (input.addons.pushNotif) list.push('Push Notification');
  if (input.addons.playStore) list.push('Publish Play Store');
  if (input.addons.appStore) list.push('Publish App Store');
  return list;
}

// Formats project estimation for WhatsApp (client mode hides internal basis/floor breakdown).
export function formatWhatsAppSummary(
  input: HitungFeeInput,
  breakdown: HitungFeeBreakdown,
  mode: CopyMode,
  projectName?: string,
): string {
  const logins = getActiveLoginLabels(input);
  const addons = getActiveAddonLabels(input);

  const lines: string[] = [
    projectName?.trim()
      ? `*ESTIMASI PENAWARAN — ${projectName.trim().toUpperCase()}*`
      : '*ESTIMASI PENAWARAN PROYEK*',
    '--------------------------------',
    `- Platform: ${PLATFORM_LABEL[input.platform]}`,
    `- Kompleksitas Frontend: ${FRONTEND_LABEL[input.frontend]}`,
    `- Fitur CRUD: ${input.crudCount} modul`,
    `- Relasi Antar Tabel: ${input.relationsCount} | Library Thirdparty: ${input.librariesCount}`,
    `- Fitur Login: ${logins.length > 0 ? logins.join(', ') : 'Tidak ada'}`,
    `- Fitur Tambahan: ${addons.length > 0 ? addons.join(', ') : 'Standar'}`,
    `- Urgensi Pengerjaan: ${URGENCY_LABEL[input.urgency]}`,
    `- Kebijakan Revisi: ${input.revisionPolicy}x revisi`,
  ];

  if (input.needInfra) {
    lines.push(`- Infrastruktur (VPS + Domain + Setup): ${formatRupiah(breakdown.infraFee)}`);
  }

  lines.push(
    '--------------------------------',
    `*TOTAL ESTIMASI: ${formatRupiah(breakdown.totalFee)}*`,
    `- Saran DP (50%): ${formatRupiah(breakdown.saranDP)}`,
    `- Saran Maintenance (10%): ${formatRupiah(breakdown.saranMaintenance)}`,
    `- Revisi di luar kuota: ${formatRupiah(breakdown.biayaRevisiLuarKuota)} / revisi`,
  );

  if (mode === 'internal') {
    lines.push(
      '--------------------------------',
      '*CATATAN INTERNAL*',
      `- Harga Net (90%): ${formatRupiah(breakdown.hargaNet)}`,
      `- Subtotal Komponen (S): ${formatRupiah(breakdown.componentsSubtotal)}`,
      `- Overhead (10%): ${formatRupiah(breakdown.overhead)}`,
      `- Biaya Urgensi: ${formatRupiah(breakdown.urgencyFee)}`,
      `- Basis Harga (Floor): ${formatRupiah(breakdown.basisHarga)} (${breakdown.isFloorActive ? 'Aktif' : 'Tidak aktif'})`,
    );
    if (input.addons.appStore) {
      lines.push(
        `- Kurs App Store ($99 x 1.25): ${formatRupiah(breakdown.usdToIdrRateUsed)}/USD -> ${formatRupiah(breakdown.appStoreFee)}`,
      );
    }
  }

  return lines.join('\n');
}
