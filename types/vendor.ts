export type DocumentType = 'pan_card' | 'gst_certificate' | 'cancelled_cheque' | 'msme_udyam';

export interface VendorDocument {
  id: string;
  type: DocumentType;
  fileName: string;
  fileSize?: string;
  uploadedAt: string;
  extractedFields: Record<string, any>;
}

export type IndianEntityType =
  | 'Private Limited'
  | 'LLP'
  | 'Partnership'
  | 'Proprietorship'
  | 'Public Limited';

export interface VendorSubmissionInput {
  submissionId: string;
  vendorName: string;
  tradeName?: string;
  entityType: IndianEntityType;
  panNumber: string;
  gstin: string;
  state: string;
  country: string;
  contactEmail: string;
  contactName: string;
  bankingInfo: {
    bankName: string;
    accountHolderName: string;
    ifscCode: string;
    accountNumber: string;
    accountType: 'Current' | 'Savings';
  };
  documents: VendorDocument[];
}

export type RuleSeverity = 'CRITICAL' | 'WARNING' | 'INFO';

export interface RuleCheckResult {
  ruleId: string;
  category: 'TAX_COMPLIANCE' | 'BANKING_SECURITY' | 'DOCUMENT_INTEGRITY' | 'ENTITY_STATUS';
  name: string;
  description: string;
  passed: boolean;
  severity: RuleSeverity;
  scoreImpact: number;
  evidence: string;
  recommendedAction?: string;
}

export interface EntityMatchResult {
  fieldComparison: string;
  submittedValue: string;
  documentValue: string;
  matchType: 'EXACT' | 'SEMANTIC_EQUIVALENT' | 'TRADE_NAME_RESOLVED' | 'MISMATCH';
  confidence: number;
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

export interface UploadedAttachment {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

export interface ExtractionMetadata {
  mode: 'structured-form' | 'gemini-llm' | 'openai-llm' | 'local-fallback';
  model?: string;
  latencyMs: number;
  notes: string;
}

export interface OnboardingDecision {
  runId: string;
  submissionId: string;
  vendorName: string;
  evaluatedAt: string;
  status: DecisionStatus;
  riskScore: number;
  riskTier: 'LOW' | 'MEDIUM' | 'HIGH';
  summaryHeadline: string;
  summaryExplanation: string;
  extractionMeta?: ExtractionMetadata;
  extractedSubmission?: VendorSubmissionInput;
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
    panMasked: string;
    gstin: string;
    ifscCode: string;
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
