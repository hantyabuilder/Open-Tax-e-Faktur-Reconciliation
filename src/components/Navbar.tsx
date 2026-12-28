import React from 'react';
import { Building2, Shield, User, Globe, FileText, CheckCircle2 } from 'lucide-react';
import { CompanyProfile } from '../types';
import { getCurrentUser, setCurrentUser } from '../services/api';

interface NavbarProps {
  company: CompanyProfile | null;
  onRoleChanged: () => void;
  activeTab: string;
}

export const Navbar: React.FC<NavbarProps> = ({ company, onRoleChanged, activeTab }) => {
  const user = getCurrentUser();

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    let email = 'admin@example.com';
    if (val === 'TAX_STAFF') email = 'tax.staff@example.com';
    else if (val === 'TAX_MANAGER') email = 'tax.manager@example.com';
    else if (val === 'EXTERNAL_AUDITOR') email = 'auditor@pwc.co.id';
    
    setCurrentUser(email, val);
    onRoleChanged();
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl flex items-center justify-center shadow-inner">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-lg tracking-tight text-white">Open-Tax-EFIN</h1>
              <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/30 font-mono">v1.0 CoreTax</span>
            </div>
            <p className="text-xs text-slate-400 truncate max-w-xs sm:max-w-md">
              {company ? `${company.companyName} (NPWP: ${company.npwp15})` : 'Loading enterprise tax profile...'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 text-xs text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>CoreTax API: <strong className="text-emerald-400">Connected</strong></span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
            <Shield className="w-4 h-4 text-indigo-400" />
            <span className="text-xs text-slate-400 hidden sm:inline">Role:</span>
            <select
              value={user.role}
              onChange={handleRoleChange}
              className="bg-slate-900 text-white text-xs font-medium rounded px-2 py-1 border border-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ADMIN">ADMIN (Full Access)</option>
              <option value="TAX_MANAGER">TAX MANAGER (Approver)</option>
              <option value="TAX_STAFF">TAX STAFF (Preparer)</option>
              <option value="EXTERNAL_AUDITOR">EXTERNAL AUDITOR (Read-Only)</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 border-l border-slate-700 pl-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-xs shadow">
              {user.email.substring(0, 2).toUpperCase()}
            </div>
            <div className="hidden xl:block text-left">
              <p className="text-xs font-medium text-slate-200">{user.email}</p>
              <p className="text-[10px] text-slate-400 font-mono">{user.role}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
