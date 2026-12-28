import React from 'react';
import { LayoutDashboard, Building, FileSpreadsheet, ArrowLeftRight, Calculator, ShieldCheck, FileText, GitBranch, Search } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  discrepancyCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, discrepancyCount }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard & KPIs', icon: LayoutDashboard },
    { id: 'company-nsfp', label: 'Company & NSFP Manager', icon: Building },
    { id: 'output-tax', label: 'Output Tax (Faktur Keluaran)', icon: FileSpreadsheet, badge: 'XML/CSV' },
    { id: 'input-tax', label: 'Input Tax (Faktur Masukan)', icon: FileSpreadsheet, badge: 'QR/XML' },
    { id: 'reconciliation', label: '3-Way Reconciliation', icon: ArrowLeftRight, count: discrepancyCount },
    { id: 'spt-masa', label: 'SPT Masa PPN & WHT Engine', icon: Calculator },
    { id: 'verifier', label: 'Public Tax Serial Verifier', icon: Search },
    { id: 'audit-logs', label: 'Immutable Audit Trail', icon: ShieldCheck },
    { id: 'docs-export', label: 'Monorepo & Docker Docs', icon: GitBranch },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 p-4 space-y-1 shrink-0">
      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">
        Enterprise Tax Modules
      </div>
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${isActive ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-800 text-slate-400'}`}>
                  {item.badge}
                </span>
              )}
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="bg-amber-500 text-slate-950 font-bold text-xs px-2 py-0.5 rounded-full">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="pt-6 mt-6 border-t border-slate-800 px-3">
        <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/60">
          <div className="flex items-center space-x-2 text-indigo-400 font-medium text-xs mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>CoreTax Direct Link v1.0</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Automated sync with Directorate General of Taxes (DJP) Sandbox & Production gateways.
          </p>
        </div>
      </div>
    </aside>
  );
};
