import React from 'react';
import { TrendingUp, TrendingDown, ArrowLeftRight, AlertTriangle, ShieldCheck, FileSpreadsheet, CheckCircle2, Building, Zap } from 'lucide-react';
import { OutputInvoice, InputInvoice, ReconciliationItem, NsfpRange, CompanyProfile, SptMasaRecord } from '../types';

interface DashboardViewProps {
  company: CompanyProfile | null;
  outputInvoices: OutputInvoice[];
  inputInvoices: InputInvoice[];
  reconciliation: ReconciliationItem[];
  nsfpList: NsfpRange[];
  sptPeriods: SptMasaRecord[];
  setActiveTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  company,
  outputInvoices,
  inputInvoices,
  reconciliation,
  nsfpList,
  sptPeriods,
  setActiveTab
}) => {
  const totalOutputVat = outputInvoices.reduce((acc, inv) => acc + inv.vatAmount, 0);
  const totalInputVat = inputInvoices.filter(i => i.creditability === 'KREDITABLE' && !i.isExpiredWindow).reduce((acc, inv) => acc + inv.vatAmount, 0);
  const pendingDiscrepancies = reconciliation.filter(r => r.status === 'PENDING').length;
  const activeNsfp = nsfpList.find(n => n.status === 'ACTIVE');
  const currentSpt = sptPeriods[0] || { netVatPayable: 0, netVatOverpayment: 5500000 };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-mono mb-1">
              <Zap className="w-3.5 h-3.5" />
              <span>CoreTax Enterprise Sandbox Active</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Open Tax e-Faktur & VAT Reconciliation</h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Automated 3-way tax matching, NSFP inventory control, CoreTax XML/CSV generation, and SPT Masa PPN calculation engine.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('output-tax')}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow transition flex items-center space-x-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Generate Output Invoice</span>
            </button>
            <button
              onClick={() => setActiveTab('reconciliation')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold shadow transition flex items-center space-x-2 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4 text-amber-400" />
              <span>View Discrepancies ({pendingDiscrepancies})</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Output VAT (Keluaran)</span>
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-white">Rp {totalOutputVat.toLocaleString('id-ID')}</p>
          <p className="text-xs text-slate-400 mt-1">{outputInvoices.length} Tax Invoices Issued</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Creditable Input VAT (Masukan)</span>
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-white">Rp {totalInputVat.toLocaleString('id-ID')}</p>
          <p className="text-xs text-slate-400 mt-1">{inputInvoices.filter(i => i.creditability === 'KREDITABLE').length} Vendor Bills Credited</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Net VAT Payable / (Overpayment)</span>
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-white">
            {currentSpt.netVatPayable > 0 ? `Rp ${currentSpt.netVatPayable.toLocaleString('id-ID')}` : `(Rp ${currentSpt.netVatOverpayment.toLocaleString('id-ID')})`}
          </p>
          <p className="text-xs text-amber-400 mt-1">Period 2026-06 • Lebih Bayar (Carry Over)</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">NSFP Serial Stock</span>
            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-white">{activeNsfp ? activeNsfp.remaining : 0} <span className="text-xs text-slate-400 font-normal">serials</span></p>
          <p className="text-xs text-emerald-400 mt-1">Active Range: {activeNsfp?.startSerial.substring(0, 7)}...</p>
        </div>
      </div>

      {/* Reconciliation & Alerts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <ArrowLeftRight className="w-5 h-5 text-indigo-400" />
              <span>3-Way Tax Reconciliation Summary</span>
            </h3>
            <button
              onClick={() => setActiveTab('reconciliation')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              View All Matching →
            </button>
          </div>

          <div className="space-y-3">
            {reconciliation.slice(0, 4).map(item => (
              <div key={item.id} className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs text-indigo-400 font-semibold">{item.serialNumber}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      item.discrepancyType === 'MATCHED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {item.discrepancyType.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white mt-1">{item.partnerName}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-slate-200">Rp {item.erpVat.toLocaleString('id-ID')}</p>
                  <span className={`text-[11px] font-medium ${item.status === 'RESOLVED' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-4 flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <span>Compliance Status & Alerts</span>
            </h3>
            <div className="space-y-4 text-xs text-slate-300">
              <div className="flex items-start space-x-3 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-300">3-Month Statutory Credit Expiration</p>
                  <p className="text-slate-400 mt-0.5">1 Input Tax Invoice from tax period 2026-05 has exceeded statutory credit window.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-300">SPT Masa PPN Ready</p>
                  <p className="text-slate-400 mt-0.5">Period 2026-06 calculated. Ready for digital signature & CoreTax XML export.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <button
              onClick={() => setActiveTab('spt-masa')}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition cursor-pointer shadow"
            >
              Open SPT Masa Workbench
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
