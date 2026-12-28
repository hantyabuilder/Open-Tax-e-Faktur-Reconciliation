import React, { useState } from 'react';
import { FileSpreadsheet, Plus, AlertTriangle, CheckCircle2, QrCode } from 'lucide-react';
import { InputInvoice, CompanyProfile } from '../types';

interface InputTaxViewProps {
  company: CompanyProfile;
  inputInvoices: InputInvoice[];
  onInputCreated: (newInv: InputInvoice) => void;
}

export const InputTaxView: React.FC<InputTaxViewProps> = ({ company, inputInvoices, onInputCreated }) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('2026-06');

  const [vendorName, setVendorName] = useState('PT Oracle Indonesia');
  const [vendorNpwp, setVendorNpwp] = useState('01.666.777.8-095.000');
  const [invoiceNumber, setInvoiceNumber] = useState('VEN-INV-2026-99');
  const [serialNumber, setSerialNumber] = useState('010.000-26.99999001');
  const [dpp, setDpp] = useState(120000000);
  const [creditability, setCreditability] = useState<'KREDITABLE' | 'NON_KREDITABLE'>('KREDITABLE');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInputCreated({
      id: 'in-' + Date.now(),
      invoiceNumber,
      serialNumber,
      taxPeriod: selectedPeriod,
      vendorName,
      vendorNpwp,
      dpp: Number(dpp),
      vatAmount: Number(dpp) * company.defaultVatRate,
      totalAmount: Number(dpp) * (1 + company.defaultVatRate),
      status: 'APPROVED',
      creditability,
      issueDate: new Date().toISOString().split('T')[0],
      isExpiredWindow: false
    });
    setShowModal(false);
  };

  const filtered = inputInvoices.filter(i => i.taxPeriod === selectedPeriod);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 p-2.5 rounded-xl text-white">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Input Tax Invoices (Faktur Pajak Masukan)</h3>
              <p className="text-xs text-slate-400">Bulk import vendor invoices, verify CoreTax QR payloads, and track creditability windows.</p>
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
              onClick={() => setShowModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Import Vendor Invoice</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="p-3 rounded-l-lg">Serial Number (NSFP)</th>
                <th className="p-3">Vendor Name</th>
                <th className="p-3 text-right">DPP (Rp)</th>
                <th className="p-3 text-right">PPN (Rp)</th>
                <th className="p-3 text-center">Creditability</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center rounded-r-lg">Statutory Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-mono font-bold text-emerald-400">{inv.serialNumber}</td>
                  <td className="p-3">
                    <p className="font-semibold text-white">{inv.vendorName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{inv.vendorNpwp} • {inv.invoiceNumber}</p>
                  </td>
                  <td className="p-3 text-right font-mono">{inv.dpp.toLocaleString('id-ID')}</td>
                  <td className="p-3 text-right font-mono font-bold text-emerald-400">{inv.vatAmount.toLocaleString('id-ID')}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      inv.creditability === 'KREDITABLE' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-700 text-slate-400'
                    }`}>
                      {inv.creditability}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      inv.status === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    {inv.isExpiredWindow ? (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Expired (&gt; 3 Mo)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Eligible</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 text-white shadow-2xl space-y-4">
            <h3 className="text-base font-bold">Import Vendor Input Tax Invoice</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Vendor Name</label>
                <input
                  type="text"
                  value={vendorName}
                  onChange={e => setVendorName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Vendor NPWP</label>
                <input
                  type="text"
                  value={vendorNpwp}
                  onChange={e => setVendorNpwp(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Invoice Number</label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={e => setInvoiceNumber(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Tax Invoice Serial (NSFP)</label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={e => setSerialNumber(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Creditability</label>
                <select
                  value={creditability}
                  onChange={e => setCreditability(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
                >
                  <option value="KREDITABLE">Kreditable (Can be Credited against Output VAT)</option>
                  <option value="NON_KREDITABLE">Non-Kreditable (Direct Expense)</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Dasar Pengenaan Pajak (DPP in IDR)</label>
                <input
                  type="number"
                  value={dpp}
                  onChange={e => setDpp(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow"
                >
                  Import & Validate QR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
