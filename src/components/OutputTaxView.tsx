import React, { useState } from 'react';
import { FileSpreadsheet, Plus, Download, Printer, Eye, CheckCircle2, FileCode } from 'lucide-react';
import { OutputInvoice, CompanyProfile } from '../types';
import { TaxInvoicePdfModal } from './TaxInvoicePdfModal';

interface OutputTaxViewProps {
  company: CompanyProfile;
  outputInvoices: OutputInvoice[];
  onInvoiceCreated: (newInv: OutputInvoice) => void;
}

export const OutputTaxView: React.FC<OutputTaxViewProps> = ({ company, outputInvoices, onInvoiceCreated }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('2026-06');
  const [selectedInvoiceForPdf, setSelectedInvoiceForPdf] = useState<OutputInvoice | null>(null);

  const [customerName, setCustomerName] = useState('PT Telkom Satelit Indonesia');
  const [customerNpwp, setCustomerNpwp] = useState('01.333.444.5-092.000');
  const [customerAddress, setCustomerAddress] = useState('Jl. Telkom Landmark Tower, Jakarta Selatan');
  const [transactionCode, setTransactionCode] = useState('01');
  const [dpp, setDpp] = useState(175000000);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInvoiceCreated({
      id: 'out-' + Date.now(),
      invoiceNumber: `INV-2026-${Math.floor(Math.random() * 9000 + 1000)}`,
      serialNumber: '', // auto assigned by backend
      transactionCode,
      taxPeriod: selectedPeriod,
      customerName,
      customerNpwp,
      customerAddress,
      dpp: Number(dpp),
      vatAmount: Number(dpp) * company.defaultVatRate,
      totalAmount: Number(dpp) * (1 + company.defaultVatRate),
      status: 'APPROVED',
      issueDate: new Date().toISOString().split('T')[0],
      approvalDate: new Date().toISOString().split('T')[0]
    });
    setShowCreateModal(false);
  };

  const handleDownloadXml = () => {
    window.open(`/api/export/coretax-xml/${selectedPeriod}`, '_blank');
  };

  const handleDownloadCsv = () => {
    window.open(`/api/export/efaktur-csv/${selectedPeriod}`, '_blank');
  };

  const filteredInvoices = outputInvoices.filter(i => i.taxPeriod === selectedPeriod);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Output Tax Invoices (Faktur Pajak Keluaran)</h3>
              <p className="text-xs text-slate-400">Generate VAT sales invoices and export CoreTax XML / e-Faktur CSV batches.</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={selectedPeriod}
              onChange={e => setSelectedPeriod(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium cursor-pointer"
            >
              <option value="2026-06">Tax Period: June 2026</option>
              <option value="2026-05">Tax Period: May 2026</option>
            </select>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Output Invoice</span>
            </button>
          </div>
        </div>

        {/* Export Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 mb-6">
          <div className="text-xs text-slate-300">
            <span>Period <strong className="text-indigo-400">{selectedPeriod}</strong> batch exports ready for Directorate General of Taxes (DJP) CoreTax.</span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownloadXml}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition cursor-pointer"
            >
              <FileCode className="w-4 h-4" />
              <span>Export CoreTax XML</span>
            </button>
            <button
              onClick={handleDownloadCsv}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-semibold shadow transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export e-Faktur CSV</span>
            </button>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="p-3 rounded-l-lg">Serial Number (NSFP)</th>
                <th className="p-3">Customer Name</th>
                <th className="p-3 text-center">Code</th>
                <th className="p-3 text-right">DPP (Rp)</th>
                <th className="p-3 text-right">PPN (Rp)</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right rounded-r-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredInvoices.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-mono font-bold text-indigo-400">{inv.serialNumber}</td>
                  <td className="p-3">
                    <p className="font-semibold text-white">{inv.customerName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{inv.customerNpwp}</p>
                  </td>
                  <td className="p-3 text-center font-mono">
                    <span className="bg-slate-800 px-2 py-0.5 rounded text-indigo-300 font-bold">{inv.transactionCode}</span>
                  </td>
                  <td className="p-3 text-right font-mono">{inv.dpp.toLocaleString('id-ID')}</td>
                  <td className="p-3 text-right font-mono font-bold text-emerald-400">{inv.vatAmount.toLocaleString('id-ID')}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      inv.status === 'UPLOADED_CORETAX' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setSelectedInvoiceForPdf(inv)}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-400 rounded-lg font-medium inline-flex items-center space-x-1 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Faktur</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Output Invoice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 text-white shadow-2xl space-y-4">
            <h3 className="text-base font-bold">Create Output Tax Invoice (Faktur Pajak Keluaran)</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Customer NPWP</label>
                <input
                  type="text"
                  value={customerNpwp}
                  onChange={e => setCustomerNpwp(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Customer Address</label>
                <input
                  type="text"
                  value={customerAddress}
                  onChange={e => setCustomerAddress(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Transaction Code</label>
                  <select
                    value={transactionCode}
                    onChange={e => setTransactionCode(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  >
                    <option value="01">01 - Standard to Third Party</option>
                    <option value="02">02 - Government Collection (Bendaharawan)</option>
                    <option value="03">03 - Government Collection (Other)</option>
                    <option value="04">04 - DPP Nilai Lain</option>
                    <option value="07">07 - VAT Exempt / Facility</option>
                    <option value="08">08 - Bonded Zone (Kawasan Berikat)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Tax Period</label>
                  <input
                    type="text"
                    value={selectedPeriod}
                    disabled
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2.5 text-slate-400 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Dasar Pengenaan Pajak (DPP Amount in IDR)</label>
                <input
                  type="number"
                  value={dpp}
                  onChange={e => setDpp(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Calculated PPN ({(company.defaultVatRate * 100)}%): <strong className="text-emerald-400 font-mono">Rp {(dpp * company.defaultVatRate).toLocaleString('id-ID')}</strong>
                </p>
              </div>
              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow"
                >
                  Generate & Assign NSFP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PDF Modal */}
      {selectedInvoiceForPdf && (
        <TaxInvoicePdfModal
          company={company}
          invoice={selectedInvoiceForPdf}
          onClose={() => setSelectedInvoiceForPdf(null)}
        />
      )}
    </div>
  );
};
