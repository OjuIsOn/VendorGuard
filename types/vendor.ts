export type DocumentType = 'w9' | 'w8_bene' | 'voided_check' | 'coi';

export interface VendorDocument {
  id: string;
  type: DocumentType;
  fileName: string;
  fileSize?: string;
  uploadedAt: string;
  rawTextPreview?: string;
  extractedFields: Record<string, any>;
}

export interface VendorSubmissionInput {
  submissionId: string;
  vendorName: string;
  dba?: string;
  entityType: 'LLC' | 'Corporation' | 'Partnership' | 'Sole Proprietorship' | 'Non-US Entity';
  taxId: string; // EIN or SSN or VAT
  taxIdType: 'EIN' | 'SSN' | 'VAT' | 'OTHER';
  country: string;
  address: {
    line1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  contactEmail: string;
  contactName: string;
  bankingInfo: {
    bankName: string;
    accountHolderName: string;
    routingNumber: string;
    accountNumber: string;
    accountType: 'Checking' | 'Savings';
  };
  documents: VendorDocument[];
}

export type RuleSeverity = 'CRITICAL' | 'WARNING' | 'INFO';

export interface RuleCheckResult {
  ruleId: string;
  category: 'TAX_COMPLIANCE' | 'BANKING_SECURITY' | 'INSURANCE_POLICY' | 'DOCUMENT_INTEGRITY';
  name: string;
  description: string;
  passed: boolean;
  severity: RuleSeverity;
  scoreImpact: number; // Penalty points if failed (e.g., -40 for bank mismatch)
  evidence: string;
  recommendedAction?: string;
}

export interface EntityMatchResult {
  fieldComparison: string;
  submittedValue: string;
  documentValue: string;
  matchType: 'EXACT' | 'SEMANTIC_EQUIVALENT' | 'DBA_RESOLVED' | 'MISMATCH';
  confidence: number; // 0 to 1
  isAcceptable: boolean;
  notes: string;
}

export type DecisionStatus = 'APPROVED' | 'PENDING' | 'REJECTED';

export interface ExecutionStage {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  durationMs?: number;
  details?: string;
  timestamp: string;
}

export interface OnboardingDecision {
  runId: string;
  submissionId: string;
  vendorName: string;
  evaluatedAt: string;
  status: DecisionStatus;
  riskScore: number; // 0 - 100 (0 = Lowest Risk, 100 = Severe Fraud Risk)
  riskTier: 'LOW' | 'MEDIUM' | 'HIGH';
  summaryHeadline: string;
  summaryExplanation: string;
  ruleChecks: RuleCheckResult[];
  entityMatches: EntityMatchResult[];
  stages: ExecutionStage[];
  vendorFollowUpEmail?: {
    recipientEmail: string;
    recipientName: string;
    subject: string;
    body: string;
    actionItems: string[];
  };
  erpSyncPayload?: {
    vendorMasterId: string;
    legalName: string;
    tradeName?: string;
    taxIdentifierEncrypted: string;
    bankRoutingMasked: string;
    bankAccountMasked: string;
    paymentTerms: string;
    status: 'ACTIVE_PAYABLE';
  };
}

export interface AuditLogEntry {
  runId: string;
  vendorName: string;
  submissionDate: string;
  status: DecisionStatus;
  riskScore: number;
  criticalFlagsCount: number;
  warningFlagsCount: number;
  scenarioTag?: string;
}
