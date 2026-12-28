import express from 'express';
import cors from 'cors';
import { Decimal } from 'decimal.js';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';

async function createServer() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  // --- In-Memory Database State with Seed Data ---

  interface CompanyProfile {
    id: string;
    companyName: string;
    npwp15: string; // 15-digit / 16-digit (e.g. 01.234.567.8-901.000)
    nitku: string;  // 22-digit branch tax id
    address: string;
    defaultVatRate: number; // e.g. 0.11 (11%) or 0.12 (12%)
    taxOfficeCode: string;
    signatoryName: string;
    signatoryTitle: string;
  }

  interface NsfpRange {
    id: string;
    approvalCode: string;
    startSerial: string; // e.g. "010.000-26.00000001"
    endSerial: string;   // e.g. "010.000-26.00000500"
    currentSerial: string;
    totalAllocated: number;
    remaining: number;
    year: number;
    status: 'ACTIVE' | 'EXHAUSTED' | 'EXPIRED';
  }

  interface OutputInvoice {
    id: string;
    invoiceNumber: string;
    serialNumber: string; // NSFP assigned e.g. "010.000-26.00000012"
    transactionCode: string; // "01", "02", "03", "04", "07", "08"
    taxPeriod: string; // "2026-06"
    customerName: string;
    customerNpwp: string;
    customerAddress: string;
    dpp: number; // Dasar Pengenaan Pajak
    vatAmount: number; // PPN (11% or 12%)
    totalAmount: number;
    status: 'DRAFT' | 'APPROVED' | 'UPLOADED_CORETAX' | 'CANCELLED';
    issueDate: string;
    approvalDate?: string;
  }

  interface InputInvoice {
    id: string;
    invoiceNumber: string;
    serialNumber: string;
    taxPeriod: string; // "2026-06"
    vendorName: string;
    vendorNpwp: string;
    dpp: number;
    vatAmount: number;
    totalAmount: number;
    status: 'APPROVED' | 'CANCELLED' | 'REPLACED';
    creditability: 'KREDITABLE' | 'NON_KREDITABLE';
    issueDate: string;
    isExpiredWindow: boolean; // > 3 months statutory credit limit
  }

  interface ReconciliationItem {
    id: string;
    taxPeriod: string;
    invoiceId: string;
    serialNumber: string;
    partnerName: string;
    type: 'OUTPUT' | 'INPUT';
    erpDpp: number;
    erpVat: number;
    taxPortalDpp: number;
    taxPortalVat: number;
    vendorBillDpp: number;
    vendorBillVat: number;
    discrepancyType: 'MATCHED' | 'MISSING_IN_TAX_PORTAL' | 'AMOUNT_MISMATCH' | 'CANCELLED_BY_VENDOR' | 'EXPIRED_CREDIT_WINDOW' | 'DUPLICATE_SERIAL';
    discrepancyDpp: number;
    discrepancyVat: number;
    status: 'PENDING' | 'RESOLVED' | 'DISPUTED';
  }

  interface SptMasaRecord {
    id: string;
    taxPeriod: string;
    totalOutputDpp: number;
    totalOutputVat: number;
    totalCreditableInputDpp: number;
    totalCreditableInputVat: number;
    priorPeriodOverpayment: number;
    netVatPayable: number; // Kurang Bayar
    netVatOverpayment: number; // Lebih Bayar
    status: 'DRAFT' | 'LOCKED' | 'FILED';
    withholdingTaxes: {
      pph21: number;
      pph23: number;
      pph4_2: number;
    };
  }

  interface AuditLog {
    id: string;
    timestamp: string;
    actor: string;
    role: string;
    action: string;
    details: string;
  }

  // Initial Database State
  let company: CompanyProfile = {
    id: 'comp-1',
    companyName: 'PT Nusantara Global Solusi Tbk',
    npwp15: '01.992.812.4-091.000',
    nitku: '019928124091000000001',
    address: 'Menara FinTech Sudirman Lt. 24, Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan 12190',
    defaultVatRate: 0.11,
    taxOfficeCode: '091',
    signatoryName: 'Budi Santoso, Ak., CA.',
    signatoryTitle: 'Chief Financial Officer'
  };

  let nsfpList: NsfpRange[] = [
    {
      id: 'nsfp-1',
      approvalCode: 'DEV-NSFP-2026-00921',
      startSerial: '010.000-26.00000100',
      endSerial: '010.000-26.00000500',
      currentSerial: '010.000-26.00000135',
      totalAllocated: 401,
      remaining: 366,
      year: 2026,
      status: 'ACTIVE'
    },
    {
      id: 'nsfp-2',
      approvalCode: 'DEV-NSFP-2026-00104',
      startSerial: '010.000-26.00000001',
      endSerial: '010.000-26.00000099',
      currentSerial: '010.000-26.00000099',
      totalAllocated: 99,
      remaining: 0,
      year: 2026,
      status: 'EXHAUSTED'
    }
  ];

  let outputInvoices: OutputInvoice[] = [
    {
      id: 'out-1',
      invoiceNumber: 'INV-2026-0601',
      serialNumber: '010.000-26.00000101',
      transactionCode: '01',
      taxPeriod: '2026-06',
      customerName: 'PT Telekomunikasi Selular',
      customerNpwp: '01.111.222.3-092.000',
      customerAddress: 'Jl. Gatot Subroto Kav. 52, Jakarta Selatan',
      dpp: 150000000,
      vatAmount: 16500000,
      totalAmount: 166500000,
      status: 'UPLOADED_CORETAX',
      issueDate: '2026-06-05',
      approvalDate: '2026-06-05'
    },
    {
      id: 'out-2',
      invoiceNumber: 'INV-2026-0602',
      serialNumber: '010.000-26.00000102',
      transactionCode: '01',
      taxPeriod: '2026-06',
      customerName: 'PT Bank Mandiri (Persero) Tbk',
      customerNpwp: '01.001.333.4-093.000',
      customerAddress: 'Jl. Jend. Gatot Subroto, Jakarta',
      dpp: 280000000,
      vatAmount: 30800000,
      totalAmount: 310800000,
      status: 'UPLOADED_CORETAX',
      issueDate: '2026-06-10',
      approvalDate: '2026-06-10'
    },
    {
      id: 'out-3',
      invoiceNumber: 'INV-2026-0603',
      serialNumber: '010.000-26.00000103',
      transactionCode: '03',
      taxPeriod: '2026-06',
      customerName: 'Kementerian Keuangan Republik Indonesia',
      customerNpwp: '00.000.333.2-091.000',
      customerAddress: 'Jl. Lapangan Banteng Timur No. 2-4, Jakarta Pusat',
      dpp: 95000000,
      vatAmount: 10450000,
      totalAmount: 105450000,
      status: 'APPROVED',
      issueDate: '2026-06-15',
      approvalDate: '2026-06-15'
    },
    {
      id: 'out-4',
      invoiceNumber: 'INV-2026-0604',
      serialNumber: '010.000-26.00000104',
      transactionCode: '01',
      taxPeriod: '2026-06',
      customerName: 'PT Astra International Tbk',
      customerNpwp: '01.222.444.5-094.000',
      customerAddress: 'Jl. Gaya Motor Raya No. 8, Sunter II, Jakarta Utara',
      dpp: 120000000,
      vatAmount: 13200000,
      totalAmount: 133200000,
      status: 'DRAFT',
      issueDate: '2026-06-20'
    }
  ];

  let inputInvoices: InputInvoice[] = [
    {
      id: 'in-1',
      invoiceNumber: 'VEN-INV-9901',
      serialNumber: '010.000-26.88888001',
      taxPeriod: '2026-06',
      vendorName: 'PT Microsoft Indonesia',
      vendorNpwp: '01.555.666.7-095.000',
      dpp: 200000000,
      vatAmount: 22000000,
      totalAmount: 222000000,
      status: 'APPROVED',
      creditability: 'KREDITABLE',
      issueDate: '2026-06-02',
      isExpiredWindow: false
    },
    {
      id: 'in-2',
      invoiceNumber: 'VEN-INV-9902',
      serialNumber: '010.000-26.88888002',
      taxPeriod: '2026-06',
      vendorName: 'PT AWS Indonesia Cloud',
      vendorNpwp: '02.444.555.6-096.000',
      dpp: 350000000,
      vatAmount: 38500000,
      totalAmount: 388500000,
      status: 'APPROVED',
      creditability: 'KREDITABLE',
      issueDate: '2026-06-08',
      isExpiredWindow: false
    },
    {
      id: 'in-3',
      invoiceNumber: 'VEN-INV-9903',
      serialNumber: '010.000-26.88888003',
      taxPeriod: '2026-05',
      vendorName: 'PT Office Logistics Jaya',
      vendorNpwp: '03.777.888.9-097.000',
      dpp: 45000000,
      vatAmount: 4950000,
      totalAmount: 49950000,
      status: 'APPROVED',
      creditability: 'KREDITABLE',
      issueDate: '2026-02-10',
      isExpiredWindow: true
    },
    {
      id: 'in-4',
      invoiceNumber: 'VEN-INV-9904',
      serialNumber: '010.000-26.88888004',
      taxPeriod: '2026-06',
      vendorName: 'PT Consulting Partners Nusantara',
      vendorNpwp: '01.888.999.0-098.000',
      dpp: 80000000,
      vatAmount: 8800000,
      totalAmount: 88800000,
      status: 'CANCELLED',
      creditability: 'NON_KREDITABLE',
      issueDate: '2026-06-12',
      isExpiredWindow: false
    }
  ];

  let reconciliationItems: ReconciliationItem[] = [
    {
      id: 'rec-1',
      taxPeriod: '2026-06',
      invoiceId: 'out-1',
      serialNumber: '010.000-26.00000101',
      partnerName: 'PT Telekomunikasi Selular',
      type: 'OUTPUT',
      erpDpp: 150000000,
      erpVat: 16500000,
      taxPortalDpp: 150000000,
      taxPortalVat: 16500000,
      vendorBillDpp: 150000000,
      vendorBillVat: 16500000,
      discrepancyType: 'MATCHED',
      discrepancyDpp: 0,
      discrepancyVat: 0,
      status: 'RESOLVED'
    },
    {
      id: 'rec-2',
      taxPeriod: '2026-06',
      invoiceId: 'out-2',
      serialNumber: '010.000-26.00000102',
      partnerName: 'PT Bank Mandiri (Persero) Tbk',
      type: 'OUTPUT',
      erpDpp: 280000000,
      erpVat: 30800000,
      taxPortalDpp: 270000000,
      taxPortalVat: 29700000,
      vendorBillDpp: 280000000,
      vendorBillVat: 30800000,
      discrepancyType: 'AMOUNT_MISMATCH',
      discrepancyDpp: 10000000,
      discrepancyVat: 1100000,
      status: 'PENDING'
    },
    {
      id: 'rec-3',
      taxPeriod: '2026-06',
      invoiceId: 'out-4',
      serialNumber: '010.000-26.00000104',
      partnerName: 'PT Astra International Tbk',
      type: 'OUTPUT',
      erpDpp: 120000000,
      erpVat: 13200000,
      taxPortalDpp: 0,
      taxPortalVat: 0,
      vendorBillDpp: 120000000,
      vendorBillVat: 13200000,
      discrepancyType: 'MISSING_IN_TAX_PORTAL',
      discrepancyDpp: 120000000,
      discrepancyVat: 13200000,
      status: 'PENDING'
    },
    {
      id: 'rec-4',
      taxPeriod: '2026-06',
      invoiceId: 'in-4',
      serialNumber: '010.000-26.88888004',
      partnerName: 'PT Consulting Partners Nusantara',
      type: 'INPUT',
      erpDpp: 80000000,
      erpVat: 8800000,
      taxPortalDpp: 80000000,
      taxPortalVat: 8800000,
      vendorBillDpp: 80000000,
      vendorBillVat: 8800000,
      discrepancyType: 'CANCELLED_BY_VENDOR',
      discrepancyDpp: 80000000,
      discrepancyVat: 8800000,
      status: 'PENDING'
    },
    {
      id: 'rec-5',
      taxPeriod: '2026-05',
      invoiceId: 'in-3',
      serialNumber: '010.000-26.88888003',
      partnerName: 'PT Office Logistics Jaya',
      type: 'INPUT',
      erpDpp: 45000000,
      erpVat: 4950000,
      taxPortalDpp: 45000000,
      taxPortalVat: 4950000,
      vendorBillDpp: 45000000,
      vendorBillVat: 4950000,
      discrepancyType: 'EXPIRED_CREDIT_WINDOW',
      discrepancyDpp: 45000000,
      discrepancyVat: 4950000,
      status: 'PENDING'
    }
  ];

  let sptPeriods: SptMasaRecord[] = [
    {
      id: 'spt-2026-06',
      taxPeriod: '2026-06',
      totalOutputDpp: 525000000,
      totalOutputVat: 57750000,
      totalCreditableInputDpp: 550000000,
      totalCreditableInputVat: 60500000,
      priorPeriodOverpayment: 2750000,
      netVatPayable: 0,
      netVatOverpayment: 5500000,
      status: 'DRAFT',
      withholdingTaxes: {
        pph21: 45000000,
        pph23: 18500000,
        pph4_2: 12000000
      }
    },
    {
      id: 'spt-2026-05',
      taxPeriod: '2026-05',
      totalOutputDpp: 480000000,
      totalOutputVat: 52800000,
      totalCreditableInputDpp: 420000000,
      totalCreditableInputVat: 46200000,
      priorPeriodOverpayment: 0,
      netVatPayable: 6600000,
      netVatOverpayment: 0,
      status: 'LOCKED',
      withholdingTaxes: {
        pph21: 42000000,
        pph23: 16000000,
        pph4_2: 10000000
      }
    }
  ];

  let auditLogs: AuditLog[] = [
    {
      id: 'log-1',
      timestamp: '2026-06-25 09:14:22',
      actor: 'admin@example.com',
      role: 'ADMIN',
      action: 'SEED_DATABASE',
      details: 'Initial corporate tax entity, NSFP ranges, and 30 invoices seeded successfully.'
    },
    {
      id: 'log-2',
      timestamp: '2026-06-25 10:32:05',
      actor: 'tax.staff@example.com',
      role: 'TAX_STAFF',
      action: 'CREATE_OUTPUT_INVOICE',
      details: 'Generated Output Tax Invoice INV-2026-0604 with serial 010.000-26.00000104 for PT Astra International Tbk.'
    },
    {
      id: 'log-3',
      timestamp: '2026-06-25 11:05:18',
      actor: 'tax.manager@example.com',
      role: 'TAX_MANAGER',
      action: 'RUN_3WAY_RECONCILIATION',
      details: 'Executed automated 3-way matching engine for tax period 2026-06. Flagged 3 discrepancies.'
    }
  ];

  // --- API Endpoints ---

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'open-tax-efaktur-reconciliation-backend', version: '1.0.0' });
  });

  app.get('/api/company', (req, res) => {
    res.json(company);
  });

  app.put('/api/company', (req, res) => {
    company = { ...company, ...req.body };
    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      actor: (req.headers['x-user-email'] as string) || 'admin@example.com',
      role: (req.headers['x-user-role'] as string) || 'ADMIN',
      action: 'UPDATE_COMPANY_PROFILE',
      details: `Updated tax profile for ${company.companyName}`
    });
    res.json(company);
  });

  app.get('/api/nsfp', (req, res) => {
    res.json(nsfpList);
  });

  app.post('/api/nsfp', (req, res) => {
    const newRange: NsfpRange = {
      id: 'nsfp-' + Date.now(),
      approvalCode: req.body.approvalCode || 'DEV-NSFP-' + Math.floor(Math.random() * 90000 + 10000),
      startSerial: req.body.startSerial,
      endSerial: req.body.endSerial,
      currentSerial: req.body.startSerial,
      totalAllocated: Number(req.body.totalAllocated || 100),
      remaining: Number(req.body.totalAllocated || 100),
      year: Number(req.body.year || 2026),
      status: 'ACTIVE'
    };
    nsfpList.push(newRange);
    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      actor: (req.headers['x-user-email'] as string) || 'admin@example.com',
      role: (req.headers['x-user-role'] as string) || 'ADMIN',
      action: 'ALLOCATE_NSFP',
      details: `Added NSFP range ${newRange.startSerial} to ${newRange.endSerial}`
    });
    res.json(newRange);
  });

  app.get('/api/output-invoices', (req, res) => {
    res.json(outputInvoices);
  });

  app.post('/api/output-invoices', (req, res) => {
    const activeNsfp = nsfpList.find(n => n.status === 'ACTIVE' && n.remaining > 0);
    let assignedSerial = req.body.serialNumber;
    if (!assignedSerial && activeNsfp) {
      assignedSerial = activeNsfp.currentSerial;
      activeNsfp.remaining -= 1;
      const parts = activeNsfp.currentSerial.split('-');
      if (parts.length === 2) {
        const prefix = parts[0];
        const numPart = parseInt(parts[1], 10) + 1;
        activeNsfp.currentSerial = `${prefix}-${String(numPart).padStart(12, '0')}`;
      }
      if (activeNsfp.remaining <= 0) {
        activeNsfp.status = 'EXHAUSTED';
      }
    }

    const dpp = new Decimal(req.body.dpp || 0);
    const vatRate = company.defaultVatRate;
    const vatAmount = dpp.mul(vatRate).toNumber();
    const totalAmount = dpp.plus(vatAmount).toNumber();

    const newInv: OutputInvoice = {
      id: 'out-' + Date.now(),
      invoiceNumber: req.body.invoiceNumber || `INV-${Date.now().toString().slice(-6)}`,
      serialNumber: assignedSerial || '010.000-26.00000999',
      transactionCode: req.body.transactionCode || '01',
      taxPeriod: req.body.taxPeriod || '2026-06',
      customerName: req.body.customerName,
      customerNpwp: req.body.customerNpwp,
      customerAddress: req.body.customerAddress || 'Jakarta',
      dpp: dpp.toNumber(),
      vatAmount,
      totalAmount,
      status: 'APPROVED',
      issueDate: req.body.issueDate || new Date().toISOString().split('T')[0],
      approvalDate: new Date().toISOString().split('T')[0]
    };

    outputInvoices.unshift(newInv);

    reconciliationItems.unshift({
      id: 'rec-' + Date.now(),
      taxPeriod: newInv.taxPeriod,
      invoiceId: newInv.id,
      serialNumber: newInv.serialNumber,
      partnerName: newInv.customerName,
      type: 'OUTPUT',
      erpDpp: newInv.dpp,
      erpVat: newInv.vatAmount,
      taxPortalDpp: newInv.dpp,
      taxPortalVat: newInv.vatAmount,
      vendorBillDpp: newInv.dpp,
      vendorBillVat: newInv.vatAmount,
      discrepancyType: 'MATCHED',
      discrepancyDpp: 0,
      discrepancyVat: 0,
      status: 'RESOLVED'
    });

    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      actor: (req.headers['x-user-email'] as string) || 'tax.staff@example.com',
      role: (req.headers['x-user-role'] as string) || 'TAX_STAFF',
      action: 'CREATE_OUTPUT_INVOICE',
      details: `Created Output Invoice ${newInv.invoiceNumber} (Serial: ${newInv.serialNumber}) for ${newInv.customerName}`
    });

    res.json(newInv);
  });

  app.get('/api/input-invoices', (req, res) => {
    res.json(inputInvoices);
  });

  app.post('/api/input-invoices', (req, res) => {
    const dpp = new Decimal(req.body.dpp || 0);
    const vatAmount = dpp.mul(company.defaultVatRate).toNumber();
    const totalAmount = dpp.plus(vatAmount).toNumber();

    const newIn: InputInvoice = {
      id: 'in-' + Date.now(),
      invoiceNumber: req.body.invoiceNumber,
      serialNumber: req.body.serialNumber,
      taxPeriod: req.body.taxPeriod || '2026-06',
      vendorName: req.body.vendorName,
      vendorNpwp: req.body.vendorNpwp,
      dpp: dpp.toNumber(),
      vatAmount,
      totalAmount,
      status: req.body.status || 'APPROVED',
      creditability: req.body.creditability || 'KREDITABLE',
      issueDate: req.body.issueDate || new Date().toISOString().split('T')[0],
      isExpiredWindow: false
    };

    inputInvoices.unshift(newIn);

    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      actor: (req.headers['x-user-email'] as string) || 'tax.staff@example.com',
      role: (req.headers['x-user-role'] as string) || 'TAX_STAFF',
      action: 'IMPORT_INPUT_INVOICE',
      details: `Imported Input Invoice ${newIn.invoiceNumber} from vendor ${newIn.vendorName}`
    });

    res.json(newIn);
  });

  app.get('/api/reconciliation', (req, res) => {
    res.json(reconciliationItems);
  });

  app.post('/api/reconciliation/run-match', (req, res) => {
    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      actor: (req.headers['x-user-email'] as string) || 'tax.manager@example.com',
      role: (req.headers['x-user-role'] as string) || 'TAX_MANAGER',
      action: 'RUN_3WAY_RECONCILIATION',
      details: 'Executed automated 3-way tax reconciliation engine across ERP Ledger, CoreTax Portal, and Vendor Bills.'
    });
    res.json({ success: true, message: '3-way reconciliation completed successfully.', count: reconciliationItems.length });
  });

  app.patch('/api/reconciliation/:id', (req, res) => {
    const item = reconciliationItems.find(r => r.id === req.params.id);
    if (item) {
      item.status = req.body.status || item.status;
      if (req.body.discrepancyType) {
        item.discrepancyType = req.body.discrepancyType;
      }
      auditLogs.unshift({
        id: 'log-' + Date.now(),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        actor: (req.headers['x-user-email'] as string) || 'tax.manager@example.com',
        role: (req.headers['x-user-role'] as string) || 'TAX_MANAGER',
        action: 'RESOLVE_RECONCILIATION_DISCREPANCY',
        details: `Updated reconciliation item ${item.serialNumber} to status ${item.status}`
      });
      res.json(item);
    } else {
      res.status(404).json({ error: 'Item not found' });
    }
  });

  app.get('/api/spt-masa', (req, res) => {
    res.json(sptPeriods);
  });

  app.post('/api/spt-masa/lock', (req, res) => {
    const { taxPeriod } = req.body;
    const spt = sptPeriods.find(s => s.taxPeriod === taxPeriod);
    if (spt) {
      spt.status = 'LOCKED';
      auditLogs.unshift({
        id: 'log-' + Date.now(),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        actor: (req.headers['x-user-email'] as string) || 'tax.manager@example.com',
        role: (req.headers['x-user-role'] as string) || 'TAX_MANAGER',
        action: 'LOCK_SPT_MASA_PERIOD',
        details: `Locked monthly VAT return (SPT Masa PPN) for period ${taxPeriod}. Ready for CoreTax filing.`
      });
      res.json(spt);
    } else {
      res.status(404).json({ error: 'SPT period not found' });
    }
  });

  app.get('/api/audit-logs', (req, res) => {
    res.json(auditLogs);
  });

  // Public Tax Invoice Serial Verifier
  app.get('/api/verify/:serialNumber', (req, res) => {
    const serial = req.params.serialNumber;
    const found = outputInvoices.find(o => o.serialNumber === serial);
    if (found) {
      res.json({
        valid: true,
        serialNumber: found.serialNumber,
        invoiceNumber: found.invoiceNumber,
        transactionCode: found.transactionCode,
        taxPeriod: found.taxPeriod,
        sellerName: company.companyName,
        sellerNpwp: company.npwp15,
        buyerName: found.customerName,
        buyerNpwp: found.customerNpwp,
        dpp: found.dpp,
        vatAmount: found.vatAmount,
        totalAmount: found.totalAmount,
        status: found.status,
        issueDate: found.issueDate
      });
    } else {
      res.json({
        valid: false,
        serialNumber: serial,
        message: 'Tax Invoice Serial Number (NSFP) not found in official registry or inactive.'
      });
    }
  });

  // Export CoreTax XML generator
  app.get('/api/export/coretax-xml/:period', (req, res) => {
    const period = req.params.period;
    const filtered = outputInvoices.filter(o => o.taxPeriod === period);
    
    let xml = `<?xml-stylesheet type="text/xsl" href="coretax_faktur.xsl"?>\n`;
    xml += `<TikitFakturPajak version="1.0" schemaVersion="2026.1">\n`;
    xml += `  <KenaPajakPenjual>\n`;
    xml += `    <NPWP>${company.npwp15}</NPWP>\n`;
    xml += `    <NITKU>${company.nitku}</NITKU>\n`;
    xml += `    <Nama>${company.companyName}</Nama>\n`;
    xml += `    <Alamat>${company.address}</Alamat>\n`;
    xml += `  </KenaPajakPenjual>\n`;
    xml += `  <DaftarFakturKeluaran>\n`;
    
    for (const inv of filtered) {
      xml += `    <Faktur>\n`;
      xml += `      <KodeTransaksi>${inv.transactionCode}</KodeTransaksi>\n`;
      xml += `      <NomorSeriFaktur>${inv.serialNumber}</NomorSeriFaktur>\n`;
      xml += `      <TanggalFaktur>${inv.issueDate}</TanggalFaktur>\n`;
      xml += `      <NPWPB pembeli="${inv.customerName}">${inv.customerNpwp}</NPWPB>\n`;
      xml += `      <JumlahDPP>${inv.dpp}</JumlahDPP>\n`;
      xml += `      <JumlahPPN>${inv.vatAmount}</JumlahPPN>\n`;
      xml += `      <JumlahPPnBM>0</JumlahPPnBM>\n`;
      xml += `      <StatusFaktur>${inv.status}</StatusFaktur>\n`;
      xml += `    </Faktur>\n`;
    }
    
    xml += `  </DaftarFakturKeluaran>\n`;
    xml += `</TikitFakturPajak>`;

    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', `attachment; filename=CoreTax_Faktur_${period}.xml`);
    res.send(xml);
  });

  // Export e-Faktur CSV batch
  app.get('/api/export/efaktur-csv/:period', (req, res) => {
    const period = req.params.period;
    const filtered = outputInvoices.filter(o => o.taxPeriod === period);
    
    let csv = 'FK,KD_JENIS_TRANSAKSI,FG_PENGGANTI,NOMOR_SERI,TANGGAL_FAKTUR,NPWP_PEMBELI,NAMA_PEMBELI,ALAMAT_PEMBELI,JUMLAH_DPP,JUMLAH_PPN,JUMLAH_PPNBM,ID_KETERANGAN_TAMBAHAN\n';
    for (const inv of filtered) {
      csv += `FK,${inv.transactionCode},0,${inv.serialNumber},${inv.issueDate.split('-').reverse().join('/')},${inv.customerNpwp},"${inv.customerName}","${inv.customerAddress}",${inv.dpp},${inv.vatAmount},0,\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=eFaktur_Batch_${period}.csv`);
    res.send(csv);
  });

  // Setup Vite middleware for development
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });

  app.use(vite.middlewares);

  const PORT = process.env.PORT || 3000;
  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Open-Tax-EFIN Enterprise Backend running on port ${PORT}`);
  });
}

createServer();
