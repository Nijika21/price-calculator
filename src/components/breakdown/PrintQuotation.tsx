import type { HitungFeeBreakdown, HitungFeeInput } from '../../lib/calculators/types';
import { formatRupiah } from '../../lib/format/rupiah';
import {
  FRONTEND_LABEL,
  getActiveAddonLabels,
  getActiveLoginLabels,
  PLATFORM_LABEL,
  URGENCY_LABEL,
} from '../../lib/format/whatsapp';

interface PrintQuotationProps {
  projectName: string;
  input: HitungFeeInput;
  breakdown: HitungFeeBreakdown;
}

export function PrintQuotation({ projectName, input, breakdown }: PrintQuotationProps) {
  const logins = getActiveLoginLabels(input);
  const addons = getActiveAddonLabels(input);
  const dateLabel = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="print-only text-[#111111]">
      <div className="border-b-2 border-[#111111] pb-4 mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">ESTIMASI PENAWARAN PROYEK</h1>
          <p className="text-sm text-[#444444] mt-1">
            {projectName.trim() ? projectName.trim() : 'Estimasi Pengembangan Aplikasi'}
          </p>
        </div>
        <div className="text-right text-sm text-[#444444]">
          <div className="font-semibold text-[#111111]">ganiworks</div>
          <div>{dateLabel}</div>
        </div>
      </div>

      <table className="w-full border-collapse text-sm mb-6">
        <thead>
          <tr className="border-b border-[#111111] text-left">
            <th className="py-2 font-semibold">Komponen Lingkup</th>
            <th className="py-2 font-semibold">Detail</th>
            <th className="py-2 font-semibold text-right">Estimasi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#dddddd]">
          <tr>
            <td className="py-2">Fitur CRUD</td>
            <td className="py-2">{input.crudCount} modul</td>
            <td className="py-2 text-right tabular-nums">{formatRupiah(breakdown.crudFee)}</td>
          </tr>
          <tr>
            <td className="py-2">Relasi Antar Tabel</td>
            <td className="py-2">{input.relationsCount} relasi</td>
            <td className="py-2 text-right tabular-nums">
              {formatRupiah(breakdown.relationsFee)}
            </td>
          </tr>
          <tr>
            <td className="py-2">Library Thirdparty</td>
            <td className="py-2">{input.librariesCount} library</td>
            <td className="py-2 text-right tabular-nums">
              {formatRupiah(breakdown.librariesFee)}
            </td>
          </tr>
          <tr>
            <td className="py-2">Autentikasi / Login</td>
            <td className="py-2">{logins.length > 0 ? logins.join(', ') : 'Tidak ada'}</td>
            <td className="py-2 text-right tabular-nums">{formatRupiah(breakdown.loginFee)}</td>
          </tr>
          <tr>
            <td className="py-2">Kompleksitas Frontend</td>
            <td className="py-2">{FRONTEND_LABEL[input.frontend]}</td>
            <td className="py-2 text-right tabular-nums">{formatRupiah(breakdown.frontendFee)}</td>
          </tr>
          <tr>
            <td className="py-2">Target Platform</td>
            <td className="py-2">{PLATFORM_LABEL[input.platform]}</td>
            <td className="py-2 text-right tabular-nums">{formatRupiah(breakdown.platformFee)}</td>
          </tr>
          <tr>
            <td className="py-2">Fitur Tambahan</td>
            <td className="py-2">{addons.length > 0 ? addons.join(', ') : 'Standar'}</td>
            <td className="py-2 text-right tabular-nums">{formatRupiah(breakdown.addonsFee)}</td>
          </tr>
          <tr>
            <td className="py-2">Overhead & Manajemen (10%)</td>
            <td className="py-2">10% dari komponen</td>
            <td className="py-2 text-right tabular-nums">{formatRupiah(breakdown.overhead)}</td>
          </tr>
          <tr>
            <td className="py-2">Urgensi Pengerjaan</td>
            <td className="py-2">{URGENCY_LABEL[input.urgency]}</td>
            <td className="py-2 text-right tabular-nums">{formatRupiah(breakdown.urgencyFee)}</td>
          </tr>
          {breakdown.infraFee > 0 ? (
            <tr>
              <td className="py-2">Infrastruktur & Setup</td>
              <td className="py-2">VPS + Domain + Setup awal</td>
              <td className="py-2 text-right tabular-nums">{formatRupiah(breakdown.infraFee)}</td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <div className="border-t-2 border-[#111111] pt-4 space-y-2 text-sm">
        <div className="flex justify-between text-lg font-bold">
          <span>TOTAL ESTIMASI BIAYA</span>
          <span className="tabular-nums">{formatRupiah(breakdown.totalFee)}</span>
        </div>
        <div className="flex justify-between text-[#333333]">
          <span>Saran Uang Muka / DP (50%)</span>
          <span className="tabular-nums font-medium">{formatRupiah(breakdown.saranDP)}</span>
        </div>
        <div className="flex justify-between text-[#333333]">
          <span>Saran Maintenance Bulanan (10%)</span>
          <span className="tabular-nums font-medium">
            {formatRupiah(breakdown.saranMaintenance)}
          </span>
        </div>
        <div className="flex justify-between text-[#333333]">
          <span>
            Kuota Revisi ({input.revisionPolicy}x revisi) — Biaya revisi di luar kuota
          </span>
          <span className="tabular-nums font-medium">
            {formatRupiah(breakdown.biayaRevisiLuarKuota)} / revisi
          </span>
        </div>
      </div>
    </div>
  );
}
