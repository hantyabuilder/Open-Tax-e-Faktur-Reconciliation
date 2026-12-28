import React from 'react';
import { X, Printer, Download, Building2, CheckCircle2 } from 'lucide-react';
import { CompanyProfile, OutputInvoice } from '../types';

interface TaxInvoicePdfModalProps {
  company: CompanyProfile;
  invoice: OutputInvoice;
  onClose: () => void;
}

export const TaxInvoicePdfModal: React.FC<TaxInvoicePdfModalProps> = ({ company, invoice, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-8 shadow-2xl relative border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 print:hidden">
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-lg text-slate-900">Official Tax Invoice (Faktur Pajak)</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Faktur Pajak Content */}
        <div className="mt-6 font-sans text-xs space-y-6">
          <div className="text-center border-b pb-4">
            <h2 className="text-base font-bold tracking-wide uppercase">FAKTUR PAJAK</h2>
            <p className="text-slate-500">Bukti Pungutan Pajak Pertambahan Nilai</p>
          </div>

          <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="space-y-1">
              <p className="font-bold text-slate-700 uppercase">Pengusaha Kena Pajak (Penjual):</p>
              <p className="font-semibold text-slate-900">{company.companyName}</p>
              <p>NPWP: <span className="font-mono font-bold">{company.npwp15}</span></p>
              <p>NITKU: <span className="font-mono">{company.nitku}</span></p>
              <p className="text-slate-600">{company.address}</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-slate-700 uppercase">Pembeli Barang Kena Pajak / Penerima Jasa:</p>
              <p className="font-semibold text-slate-900">{invoice.customerName}</p>
              <p>NPWP / NIK: <span className="font-mono font-bold">{invoice.customerNpwp}</span></p>
              <p className="text-slate-600">{invoice.customerAddress}</p>
            </div>
          </div>

          <div className="flex items-center justify-between bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-indigo-900">
            <div>
              <p className="text-[11px] text-indigo-600 font-semibold uppercase">Kode & Nomor Seri Faktur Pajak:</p>
              <p className="text-base font-mono font-bold tracking-wider">{invoice.serialNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-indigo-600 font-semibold uppercase">Tanggal Faktur:</p>
              <p className="font-bold">{invoice.issueDate}</p>
            </div>
          </div>

          <table className="w-full text-left border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-slate-700 uppercase text-[10px]">
                <th className="border border-slate-300 p-2.5">No.</th>
                <th className="border border-slate-300 p-2.5">Nama Barang Kena Pajak / Jasa Kena Pajak</th>
                <th className="border border-slate-300 p-2.5 text-right">Harga Satuan (Rp)</th>
                <th className="border border-slate-300 p-2.5 text-right">Jumlah DPP (Rp)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-300 p-2.5 text-center">1</td>
                <td className="border border-slate-300 p-2.5">Enterprise Software License & Professional Implementation Services ({invoice.taxPeriod})</td>
                <td className="border border-slate-300 p-2.5 text-right font-mono">{invoice.dpp.toLocaleString('id-ID')}</td>
                <td className="border border-slate-300 p-2.5 text-right font-mono font-bold">{invoice.dpp.toLocaleString('id-ID')}</td>
              </tr>
            </tbody>
          </table>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-[11px] text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">Catatan Validasi CoreTax DJP:</p>
              <p>Status Approval: <strong className="text-emerald-600">{invoice.status}</strong></p>
              <p>Kode Transaksi: <strong className="font-mono">{invoice.transactionCode}</strong> (Standar)</p>
            </div>
            <div className="space-y-1 text-right text-xs">
              <div className="flex justify-between py-1 border-b">
                <span className="text-slate-600">Dasar Pengenaan Pajak (DPP):</span>
                <span className="font-mono font-semibold">Rp {invoice.dpp.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span className="text-slate-600">PPN (11%):</span>
                <span className="font-mono font-semibold">Rp {invoice.vatAmount.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between py-1 text-sm font-bold text-indigo-900 bg-indigo-50/50 p-1.5 rounded">
                <span>Total Faktur:</span>
                <span className="font-mono">Rp {invoice.totalAmount.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex justify-between items-end text-xs">
            <div>
              <p className="text-slate-500">Sesuai dengan ketentuan yang berlaku,</p>
              <p className="text-slate-500">Direktorat Jenderal Pajak menyatakan faktur ini telah ditandatangani secara elektronik.</p>
            </div>
            <div className="text-center">
              <p className="font-semibold">{company.address.split(',').pop()?.trim() || 'Jakarta'}, {invoice.issueDate}</p>
              <p className="mt-12 font-bold underline">{company.signatoryName}</p>
              <p className="text-slate-500">{company.signatoryTitle}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
