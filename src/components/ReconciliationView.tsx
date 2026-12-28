import React, { useState } from 'react';
import { ArrowLeftRight, AlertTriangle, CheckCircle2, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';
import { ReconciliationItem } from '../types';

interface ReconciliationViewProps {
  reconciliation: ReconciliationItem[];
  onRunMatch: () => void;
  onUpdateStatus: (id: string, status: string) => void;
}

export const ReconciliationView: React.FC<ReconciliationViewProps> = ({
  reconciliation,
  onRunMatch,
  onUpdateStatus
}) => {
  const [filterPeriod, setFilterPeriod] = useState('2026-06');
  const [filterType, setFilterType] = useState('ALL');
  const [isRunning, setIsRunning] = useState(false);

  const handleRunClick = async () => {
    setIsRunning(true);
    await onRunMatch();
    setTimeout(() => setIsRunning(false), 800);
  };

  const filtered = reconciliation.filter(r => {
    if (filterPeriod && r.taxPeriod !== filterPeriod) return false;
    if (filterType !== 'ALL' && r.discrepancyType !== filterType) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-amber-600 p-2.5 rounded-xl text-white">
              <ArrowLeftRight className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">3-Way Tax Reconciliation Engine</h3>
              <p className="text-xs text-slate-400">Cross-match internal ERP AR/AP ledgers against tax authority e-Faktur portal records and vendor bills.</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={filterPeriod}
              onChange={e => setFilterPeriod(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium cursor-pointer"
            >
              <option value="2026-06">Period: June 2026</option>
              <option value="2026-05">Period: May 2026</option>
            </select>
            <button
              onClick={handleRunClick}
              disabled={isRunning}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
              <span>{isRunning ? 'Running Matching...' : 'Run Automated 3-Way Match'}</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['ALL', 'MATCHED', 'AMOUNT_MISMATCH', 'MISSING_IN_TAX_PORTAL', 'CANCELLED_BY_VENDOR', 'EXPIRED_CREDIT_WINDOW'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                filterType === type ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {type.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="p-3 rounded-l-lg">Serial / Partner</th>
                <th className="p-3 text-right">ERP Ledger (Rp)</th>
                <th className="p-3 text-right">Tax Portal (Rp)</th>
                <th className="p-3 text-right">Vendor Bill (Rp)</th>
                <th className="p-3 text-center">Discrepancy Type</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right rounded-r-lg">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map(item => (
                <tr key={item.id} className="hover:bg-slate-800/40">
                  <td className="p-3">
                    <p className="font-mono font-bold text-indigo-400">{item.serialNumber}</p>
                    <p className="font-semibold text-white mt-0.5">{item.partnerName}</p>
                    <span className="text-[10px] text-slate-400 uppercase">{item.type}</span>
                  </td>
                  <td className="p-3 text-right font-mono font-medium">Rp {item.erpVat.toLocaleString('id-ID')}</td>
                  <td className="p-3 text-right font-mono font-medium">Rp {item.taxPortalVat.toLocaleString('id-ID')}</td>
                  <td className="p-3 text-right font-mono font-medium">Rp {item.vendorBillVat.toLocaleString('id-ID')}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                      item.discrepancyType === 'MATCHED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {item.discrepancyType.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                      item.status === 'RESOLVED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    {item.status !== 'RESOLVED' ? (
                      <button
                        onClick={() => onUpdateStatus(item.id, 'RESOLVED')}
                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium shadow transition cursor-pointer"
                      >
                        Auto-Resolve
                      </button>
                    ) : (
                      <span className="text-emerald-400 font-semibold inline-flex items-center space-x-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Resolved</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
