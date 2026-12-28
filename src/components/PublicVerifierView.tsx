import React, { useState } from 'react';
import { Search, CheckCircle2, XCircle, Building2, ShieldCheck } from 'lucide-react';
import { verifyTaxInvoice } from '../services/api';

export const PublicVerifierView: React.FC = () => {
  const [serialInput, setSerialInput] = useState('010.000-26.00000101');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const data = await verifyTaxInvoice(serialInput);
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl text-center space-y-4">
        <div className="inline-flex p-3 bg-indigo-600 rounded-2xl text-white shadow-inner mb-2">
          <Search className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">Public Tax Invoice & NSFP Verifier</h2>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Verify whether an issued tax invoice serial number (NSFP) is valid, active, or cancelled/replaced in official corporate registry.
        </p>

        <form onSubmit={handleVerify} className="flex gap-2 max-w-md mx-auto pt-2">
          <input
            type="text"
            value={serialInput}
            onChange={e => setSerialInput(e.target.value)}
            placeholder="e.g. 010.000-26.00000101"
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition shadow cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>
      </div>

      {result && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              {result.valid ? (
                <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              ) : (
                <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl">
                  <XCircle className="w-6 h-6" />
                </div>
              )}
              <div>
                <h3 className="font-bold text-base text-white">
                  {result.valid ? 'Tax Invoice Valid & Active' : 'Invalid or Unregistered Serial Number'}
                </h3>
                <p className="text-xs text-slate-400 font-mono">{result.serialNumber}</p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              result.valid ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
            }`}>
              {result.valid ? 'VERIFIED' : 'FAILED'}
            </span>
          </div>

          {result.valid && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-2">
                <span className="text-slate-400 uppercase font-semibold">Seller Details</span>
                <p className="font-bold text-white text-sm">{result.sellerName}</p>
                <p>NPWP: <span className="font-mono text-emerald-400">{result.sellerNpwp}</span></p>
              </div>
              <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-2">
                <span className="text-slate-400 uppercase font-semibold">Buyer Details</span>
                <p className="font-bold text-white text-sm">{result.buyerName}</p>
                <p>NPWP: <span className="font-mono text-indigo-400">{result.buyerNpwp}</span></p>
              </div>
              <div className="md:col-span-2 bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 flex items-center justify-between">
                <div>
                  <span className="text-slate-400">Dasar Pengenaan Pajak (DPP):</span>
                  <p className="font-mono font-bold text-white text-sm mt-0.5">Rp {result.dpp.toLocaleString('id-ID')}</p>
                </div>
                <div>
                  <span className="text-slate-400">VAT Amount (PPN 11%):</span>
                  <p className="font-mono font-bold text-emerald-400 text-sm mt-0.5">Rp {result.vatAmount.toLocaleString('id-ID')}</p>
                </div>
                <div>
                  <span className="text-slate-400">Issue Date:</span>
                  <p className="font-mono font-bold text-indigo-400 text-sm mt-0.5">{result.issueDate}</p>
                </div>
              </div>
            </div>
          )}

          {!result.valid && (
            <p className="text-xs text-rose-400 text-center py-4">{result.message}</p>
          )}
        </div>
      )}
    </div>
  );
};
