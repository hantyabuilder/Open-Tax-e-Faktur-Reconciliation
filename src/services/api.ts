import { CompanyProfile, NsfpRange, OutputInvoice, InputInvoice, ReconciliationItem, SptMasaRecord, AuditLog } from '../types';

let currentUserEmail = 'admin@example.com';
let currentUserRole = 'ADMIN'; // ADMIN | TAX_STAFF | TAX_MANAGER | EXTERNAL_AUDITOR

export function setCurrentUser(email: string, role: string) {
  currentUserEmail = email;
  currentUserRole = role;
}

export function getCurrentUser() {
  return { email: currentUserEmail, role: currentUserRole };
}

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    'x-user-email': currentUserEmail,
    'x-user-role': currentUserRole
  };
}

export async function fetchCompany(): Promise<CompanyProfile> {
  const res = await fetch('/api/company');
  return res.json();
}

export async function updateCompany(data: Partial<CompanyProfile>): Promise<CompanyProfile> {
  const res = await fetch('/api/company', {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function fetchNsfp(): Promise<NsfpRange[]> {
  const res = await fetch('/api/nsfp');
  return res.json();
}

export async function createNsfp(data: Partial<NsfpRange>): Promise<NsfpRange> {
  const res = await fetch('/api/nsfp', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function fetchOutputInvoices(): Promise<OutputInvoice[]> {
  const res = await fetch('/api/output-invoices');
  return res.json();
}

export async function createOutputInvoice(data: any): Promise<OutputInvoice> {
  const res = await fetch('/api/output-invoices', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function fetchInputInvoices(): Promise<InputInvoice[]> {
  const res = await fetch('/api/input-invoices');
  return res.json();
}

export async function createInputInvoice(data: any): Promise<InputInvoice> {
  const res = await fetch('/api/input-invoices', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function fetchReconciliation(): Promise<ReconciliationItem[]> {
  const res = await fetch('/api/reconciliation');
  return res.json();
}

export async function runReconciliationMatch(): Promise<any> {
  const res = await fetch('/api/reconciliation/run-match', {
    method: 'POST',
    headers: getHeaders()
  });
  return res.json();
}

export async function updateReconciliationStatus(id: string, status: string, discrepancyType?: string): Promise<ReconciliationItem> {
  const res = await fetch(`/api/reconciliation/${id}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status, discrepancyType })
  });
  return res.json();
}

export async function fetchSptMasa(): Promise<SptMasaRecord[]> {
  const res = await fetch('/api/spt-masa');
  return res.json();
}

export async function lockSptPeriod(taxPeriod: string): Promise<SptMasaRecord> {
  const res = await fetch('/api/spt-masa/lock', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ taxPeriod })
  });
  return res.json();
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const res = await fetch('/api/audit-logs');
  return res.json();
}

export async function verifyTaxInvoice(serial: string): Promise<any> {
  const res = await fetch(`/api/verify/${encodeURIComponent(serial)}`);
  return res.json();
}
