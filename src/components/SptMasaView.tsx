import React, { useState } from 'react';
import { Calculator, Lock, FileText, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SptMasaRecord } from '../types';
import { Decimal } from 'decimal.js';

interface SptMasaViewProps {
  sptPeriods: SptMasaRecord[];
  onLockPeriod: (period: string) => void;
}

export const SptMasaView: React.FC<SptMasaViewProps> = ({ sptPeriods, onLockPeriod }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('2026-06');
  const spt = sptPeriods.find(s => s.taxPeriod === selectedPeriod) || sptPeriods[0];

  const outputVat = new Decimal(spt?.totalOutputVat || 0);
  const inputVat = new Decimal(spt?.totalCreditableInputVat || 0);
  const priorOverpayment = new Decimal(spt?.priorPeriodOverpayment || 0);

  // Formula: Net VAT Payable = Output VAT - Input VAT - Prior Overpayment
  const subTotal = outputVat.minus(inputVat).minus(priorOverpayment);
  const netPayable = subTotal.greaterThan(0) ? subTotal.toNumber() : 0;
  const netOverpayment = subTotal.lessThan(0) ? subTotal.abs().toNumber() : 0;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Monthly VAT Return (SPT Masa PPN 1111)</h3>
              <p className="text-xs text-slate-400">Net Output VAT against creditable Input VAT, calculation of Kurang Bayar or Lebih Bayar.</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={selectedPeriod}
              onChange={e => setSelectedPeriod(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium cursor-pointer"
            >
              <option value="2026-06">Period: June 2026</option>
              <option value="2026-05">Period: May 2026</option>
            </select>
            {spt?.status === 'DRAFT' && (
              <button
                onClick={() => onLockPeriod(selectedPeriod)}
                className="flex items-center space-x-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow transition cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Lock Period & Sign SPT</span>
              </button>
            )}
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center justify-between bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 mb-6">
          <div>
            <span className="text-xs text-slate-400">Filing Period Status:</span>
            <p className="text-sm font-bold text-white uppercase mt-0.5">{selectedPeriod} • <span className={spt?.status === 'LOCKED' ? 'text-emerald-400' : 'text-amber-400'}>{spt?.status || 'DRAFT'}</span></p>
          </div>
          <div>
            <span className="text-xs text-slate-400">CoreTax Submission Code:</span>
            <p className="font-mono text-xs text-indigo-400 font-bold">CORETAX-SPT-2026-{selectedPeriod.replace('-', '')}-901</p>
          </div>
        </div>

        {/* Calculation Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800/40 border border-slate-700/80 rounded-xl p-5 space-y-4">
            <h4 className="font-bold text-sm text-indigo-400 border-b border-slate-700 pb-2">VAT Calculation (PPN)</h4>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Output DPP (Dasar Pengenaan Pajak):</span>
                <span className="font-mono font-bold text-white">Rp {spt?.totalOutputDpp.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Output VAT (PPN Keluaran - 11%):</span>
                <span className="font-mono font-bold text-indigo-400">Rp {spt?.totalOutputVat.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-700">
                <span className="text-slate-400">Total Creditable Input VAT (PPN Masukan):</span>
                <span className="font-mono font-bold text-emerald-400">Rp {spt?.totalCreditableInputVat.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Prior Period Overpayment Carried Forward:</span>
                <span className="font-mono font-bold text-slate-200">Rp {spt?.priorPeriodOverpayment.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-700 text-sm font-bold bg-indigo-950/40 p-3 rounded-lg">
                <span className="text-white">Net VAT Position:</span>
                <span className={`font-mono ${netPayable > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {netPayable > 0 ? `Kurang Bayar: Rp ${netPayable.toLocaleString('id-ID')}` : `Lebih Bayar: Rp ${netOverpayment.toLocaleString('id-ID')}`}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-700/80 rounded-xl p-5 space-y-4">
            <h4 className="font-bold text-sm text-purple-400 border-b border-slate-700 pb-2">Withholding Tax Summary (PPh Pot/Put)</h4>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">PPh Pasal 21 (Employee Payroll Tax):</span>
                <span className="font-mono font-bold text-white">Rp {spt?.withholdingTaxes.pph21.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">PPh Pasal 23 (Services & Dividends):</span>
                <span className="font-mono font-bold text-white">Rp {spt?.withholdingTaxes.pph23.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">PPh Pasal 4(2) (Final Real Estate & Construction):</span>
                <span className="font-mono font-bold text-white">Rp {spt?.withholdingTaxes.pph4_2.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-700 text-sm font-bold bg-purple-950/40 p-3 rounded-lg">
                <span className="text-white">Total Withholding Remittance:</span>
                <span className="font-mono text-purple-300">
                  Rp {(spt?.withholdingTaxes.pph21 + spt?.withholdingTaxes.pph23 + spt?.withholdingTaxes.pph4_2).toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
