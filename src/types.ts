export interface CompanyProfile {
  id: string;
  companyName: string;
  npwp15: string;
  nitku: string;
  address: string;
  defaultVatRate: number;
  taxOfficeCode: string;
  signatoryName: string;
  signatoryTitle: string;
}

export interface NsfpRange {
  id: string;
  approvalCode: string;
  startSerial: string;
  endSerial: string;
  currentSerial: string;
  totalAllocated: number;
  remaining: number;
  year: number;
  status: 'ACTIVE' | 'EXHAUSTED' | 'EXPIRED';
}

export interface OutputInvoice {
  id: string;
  invoiceNumber: string;
  serialNumber: string;
  transactionCode: string;
  taxPeriod: string;
  customerName: string;
  customerNpwp: string;
  customerAddress: string;
  dpp: number;
  vatAmount: number;
  totalAmount: number;
  status: 'DRAFT' | 'APPROVED' | 'UPLOADED_CORETAX' | 'CANCELLED';
  issueDate: string;
  approvalDate?: string;
}

export interface InputInvoice {
  id: string;
  invoiceNumber: string;
  serialNumber: string;
  taxPeriod: string;
  vendorName: string;
  vendorNpwp: string;
  dpp: number;
  vatAmount: number;
  totalAmount: number;
  status: 'APPROVED' | 'CANCELLED' | 'REPLACED';
  creditability: 'KREDITABLE' | 'NON_KREDITABLE';
  issueDate: string;
  isExpiredWindow: boolean;
}

export interface ReconciliationItem {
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

export interface SptMasaRecord {
  id: string;
  taxPeriod: string;
  totalOutputDpp: number;
  totalOutputVat: number;
  totalCreditableInputDpp: number;
  totalCreditableInputVat: number;
  priorPeriodOverpayment: number;
  netVatPayable: number;
  netVatOverpayment: number;
  status: 'DRAFT' | 'LOCKED' | 'FILED';
  withholdingTaxes: {
    pph21: number;
    pph23: number;
    pph4_2: number;
  };
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  details: string;
}
