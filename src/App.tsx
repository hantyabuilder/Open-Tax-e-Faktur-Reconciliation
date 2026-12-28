import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { CompanyNsfpView } from './components/CompanyNsfpView';
import { OutputTaxView } from './components/OutputTaxView';
import { InputTaxView } from './components/InputTaxView';
import { ReconciliationView } from './components/ReconciliationView';
import { SptMasaView } from './components/SptMasaView';
import { PublicVerifierView } from './components/PublicVerifierView';
import { AuditLogView } from './components/AuditLogView';
import { DocsExportView } from './components/DocsExportView';
import { CompanyProfile, NsfpRange, OutputInvoice, InputInvoice, ReconciliationItem, SptMasaRecord, AuditLog } from './types';
import {
  fetchCompany,
  updateCompany,
  fetchNsfp,
  createNsfp,
  fetchOutputInvoices,
  createOutputInvoice,
  fetchInputInvoices,
  createInputInvoice,
  fetchReconciliation,
  runReconciliationMatch,
  updateReconciliationStatus,
  fetchSptMasa,
  lockSptPeriod,
  fetchAuditLogs
} from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [nsfpList, setNsfpList] = useState<NsfpRange[]>([]);
  const [outputInvoices, setOutputInvoices] = useState<OutputInvoice[]>([]);
  const [inputInvoices, setInputInvoices] = useState<InputInvoice[]>([]);
  const [reconciliation, setReconciliation] = useState<ReconciliationItem[]>([]);
  const [sptPeriods, setSptPeriods] = useState<SptMasaRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [comp, nsfp, out, inc, rec, spt, logs] = await Promise.all([
        fetchCompany(),
        fetchNsfp(),
        fetchOutputInvoices(),
        fetchInputInvoices(),
        fetchReconciliation(),
        fetchSptMasa(),
        fetchAuditLogs()
      ]);
      setCompany(comp);
      setNsfpList(nsfp);
      setOutputInvoices(out);
      setInputInvoices(inc);
      setReconciliation(rec);
      setSptPeriods(spt);
      setAuditLogs(logs);
    } catch (err) {
      console.error('Failed to load application data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCompanyUpdated = async (updated: CompanyProfile) => {
    const res = await updateCompany(updated);
    setCompany(res);
    loadData();
  };

  const handleNsfpAdded = async (newNsfp: NsfpRange) => {
    await createNsfp(newNsfp);
    loadData();
  };

  const handleInvoiceCreated = async (newInv: OutputInvoice) => {
    await createOutputInvoice(newInv);
    loadData();
  };

  const handleInputCreated = async (newIn: InputInvoice) => {
    await createInputInvoice(newIn);
    loadData();
  };

  const handleRunMatch = async () => {
    await runReconciliationMatch();
    loadData();
  };

  const handleUpdateReconciliation = async (id: string, status: string) => {
    await updateReconciliationStatus(id, status);
    loadData();
  };

  const handleLockSpt = async (period: string) => {
    await lockSptPeriod(period);
    loadData();
  };

  if (loading || !company) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-medium text-slate-400">Initializing Open Tax e-Faktur Enterprise System...</p>
        </div>
      </div>
    );
  }

  const pendingDiscrepancies = reconciliation.filter(r => r.status === 'PENDING').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      <Navbar company={company} onRoleChanged={loadData} activeTab={activeTab} />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} discrepancyCount={pendingDiscrepancies} />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              company={company}
              outputInvoices={outputInvoices}
              inputInvoices={inputInvoices}
              reconciliation={reconciliation}
              nsfpList={nsfpList}
              sptPeriods={sptPeriods}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === 'company-nsfp' && (
            <CompanyNsfpView
              company={company}
              nsfpList={nsfpList}
              onCompanyUpdated={handleCompanyUpdated}
              onNsfpAdded={handleNsfpAdded}
            />
          )}
          {activeTab === 'output-tax' && (
            <OutputTaxView
              company={company}
              outputInvoices={outputInvoices}
              onInvoiceCreated={handleInvoiceCreated}
            />
          )}
          {activeTab === 'input-tax' && (
            <InputTaxView
              company={company}
              inputInvoices={inputInvoices}
              onInputCreated={handleInputCreated}
            />
          )}
          {activeTab === 'reconciliation' && (
            <ReconciliationView
              reconciliation={reconciliation}
              onRunMatch={handleRunMatch}
              onUpdateStatus={handleUpdateReconciliation}
            />
          )}
          {activeTab === 'spt-masa' && (
            <SptMasaView
              sptPeriods={sptPeriods}
              onLockPeriod={handleLockSpt}
            />
          )}
          {activeTab === 'verifier' && <PublicVerifierView />}
          {activeTab === 'audit-logs' && <AuditLogView auditLogs={auditLogs} />}
          {activeTab === 'docs-export' && <DocsExportView />}
        </main>
      </div>
    </div>
  );
}
