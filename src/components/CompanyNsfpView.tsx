import React, { useState } from 'react';
import { Building2, Plus, ShieldCheck, Key, AlertCircle } from 'lucide-react';
import { CompanyProfile, NsfpRange } from '../types';

interface CompanyNsfpViewProps {
  company: CompanyProfile;
  nsfpList: NsfpRange[];
  onCompanyUpdated: (updated: CompanyProfile) => void;
  onNsfpAdded: (newNsfp: NsfpRange) => void;
}

export const CompanyNsfpView: React.FC<CompanyNsfpViewProps> = ({
  company,
  nsfpList,
  onCompanyUpdated,
  onNsfpAdded
}) => {
  const [formData, setFormData] = useState<CompanyProfile>(company);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [showNsfpModal, setShowNsfpModal] = useState(false);
  const [newStart, setNewStart] = useState('010.000-26.00000501');
  const [newEnd, setNewEnd] = useState('010.000-26.00001000');
  const [newTotal, setNewTotal] = useState(500);

  const handleCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompanyUpdated(formData);
    setIsEditingCompany(false);
  };

  const handleNsfpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNsfpAdded({
      id: 'nsfp-' + Date.now(),
      approvalCode: 'DEV-NSFP-2026-' + Math.floor(Math.random() * 90000 + 10000),
      startSerial: newStart,
      endSerial: newEnd,
      currentSerial: newStart,
      totalAllocated: Number(newTotal),
      remaining: Number(newTotal),
      year: 2026,
      status: 'ACTIVE'
    });
    setShowNsfpModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Company Profile Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Corporate Tax Profile (NPWP & NITKU)</h3>
              <p className="text-xs text-slate-400">Manage registered corporate taxpayer entity and branch tax registration details.</p>
            </div>
          </div>
          <button
            onClick={() => setIsEditingCompany(!isEditingCompany)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            {isEditingCompany ? 'Cancel' : 'Edit Tax Profile'}
          </button>
        </div>

        {isEditingCompany ? (
          <form onSubmit={handleCompanySubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Company Name</label>
              <input
                type="text"
                value={formData.companyName}
                onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">NPWP (15/16 Digit)</label>
              <input
                type="text"
                value={formData.npwp15}
                onChange={e => setFormData({ ...formData, npwp15: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">NITKU (22 Digit Branch ID)</label>
              <input
                type="text"
                value={formData.nitku}
                onChange={e => setFormData({ ...formData, nitku: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Default VAT Rate (%)</label>
              <select
                value={formData.defaultVatRate}
                onChange={e => setFormData({ ...formData, defaultVatRate: parseFloat(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
              >
                <option value={0.11}>11% (Standard PPN)</option>
                <option value={0.12}>12% (CoreTax 2026 Rate)</option>
                <option value={0.0}>0% (Export / Exempt)</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-slate-400 mb-1">Registered Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Signatory Name (Authorized Officer)</label>
              <input
                type="text"
                value={formData.signatoryName}
                onChange={e => setFormData({ ...formData, signatoryName: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Signatory Title</label>
              <input
                type="text"
                value={formData.signatoryTitle}
                onChange={e => setFormData({ ...formData, signatoryTitle: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
              />
            </div>
            <div className="md:col-span-2 flex justify-end space-x-3 pt-4 border-t border-slate-800">
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow transition cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-1">
              <span className="text-slate-400">Company Name</span>
              <p className="font-bold text-white text-sm">{company.companyName}</p>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-1">
              <span className="text-slate-400">NPWP / NITKU</span>
              <p className="font-mono font-bold text-emerald-400">{company.npwp15}</p>
              <p className="font-mono text-slate-400 text-[11px]">{company.nitku}</p>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-1">
              <span className="text-slate-400">Default VAT Rate</span>
              <p className="font-bold text-indigo-400 text-sm">{(company.defaultVatRate * 100)}%</p>
            </div>
            <div className="md:col-span-3 bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-1">
              <span className="text-slate-400">Registered Corporate Address</span>
              <p className="text-slate-200">{company.address}</p>
            </div>
          </div>
        )}
      </div>

      {/* NSFP Serial Range Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-600 p-2.5 rounded-xl text-white">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Tax Invoice Serial Number (NSFP) Ranges</h3>
              <p className="text-xs text-slate-400">Allocated Tax Serial Numbers from Directorate General of Taxes (DJP) CoreTax.</p>
            </div>
          </div>
          <button
            onClick={() => setShowNsfpModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Request / Add NSFP Range</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="p-3 rounded-l-lg">Approval Code</th>
                <th className="p-3">Start Serial</th>
                <th className="p-3">End Serial</th>
                <th className="p-3">Current Serial</th>
                <th className="p-3 text-center">Total Allocated</th>
                <th className="p-3 text-center">Remaining</th>
                <th className="p-3 rounded-r-lg">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {nsfpList.map(n => (
                <tr key={n.id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-mono font-bold text-indigo-400">{n.approvalCode}</td>
                  <td className="p-3 font-mono">{n.startSerial}</td>
                  <td className="p-3 font-mono">{n.endSerial}</td>
                  <td className="p-3 font-mono font-bold text-emerald-400">{n.currentSerial}</td>
                  <td className="p-3 text-center font-mono">{n.totalAllocated}</td>
                  <td className="p-3 text-center font-mono font-bold text-amber-400">{n.remaining}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                      n.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {n.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* NSFP Modal */}
      {showNsfpModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 text-white shadow-2xl space-y-4">
            <h3 className="text-base font-bold">Allocate New NSFP Range</h3>
            <form onSubmit={handleNsfpSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Start Serial Number</label>
                <input
                  type="text"
                  value={newStart}
                  onChange={e => setNewStart(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">End Serial Number</label>
                <input
                  type="text"
                  value={newEnd}
                  onChange={e => setNewEnd(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Total Quantity</label>
                <input
                  type="number"
                  value={newTotal}
                  onChange={e => setNewTotal(parseInt(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNsfpModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow"
                >
                  Allocate Range
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
