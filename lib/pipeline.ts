import {
  ExecutionStage,
  ExtractionMetadata,
  OnboardingDecision,
  VendorSubmissionInput,
} from '@/types/vendor';
import { runDeterministicChecks } from './rules/deterministic';
import { reconcileEntities } from './rules/reconciliation';
import { evaluateOnboardingDecision } from './rules/risk-engine';
import { generateVendorCommunication } from './email-generator';

export async function executeOnboardingPipeline(
  input: VendorSubmissionInput,
  extractionMeta?: ExtractionMetadata
): Promise<OnboardingDecision> {
  const runId = `RUN-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
  const evaluatedAt = new Date().toISOString();

  const effectiveMeta: ExtractionMetadata = extractionMeta || {
    mode: 'structured-form',
    latencyMs: 120,
    notes: 'Validated structured form submission and attached document schemas.',
  };

  const stages: ExecutionStage[] = [
    {
      id: 'stage-1',
      name: 'Document Ingestion & Schema Extraction',
      status: 'pending',
      timestamp: new Date().toISOString(),
    },
    {
      id: 'stage-2',
      name: 'Deterministic PAN, GSTIN & IFSC Checks',
      status: 'pending',
      timestamp: new Date().toISOString(),
    },
    {
      id: 'stage-3',
      name: 'Cross-Entity Reconciliation & Fraud Screening',
      status: 'pending',
      timestamp: new Date().toISOString(),
    },
    {
      id: 'stage-4',
      name: 'Weighted Risk Scoring & Policy Decision',
      status: 'pending',
      timestamp: new Date().toISOString(),
    },
    {
      id: 'stage-5',
      name: 'ERP Vendor Master Sync / Clarification Draft',
      status: 'pending',
      timestamp: new Date().toISOString(),
    },
  ];

  // Stage 1: Ingestion & Extraction
  stages[0].status = 'completed';
  stages[0].durationMs = effectiveMeta.latencyMs;
  stages[0].details = `${effectiveMeta.notes} (${input.documents.length} document(s) mapped)`;

  // Stage 2: Deterministic Rules
  const ruleChecks = runDeterministicChecks(input);
  const passedRules = ruleChecks.filter(r => r.passed).length;
  stages[1].status = 'completed';
  stages[1].durationMs = 160;
  stages[1].details = `Evaluated ${ruleChecks.length} Indian statutory rules (${passedRules} passed, ${ruleChecks.length - passedRules} flagged)`;

  // Stage 3: Entity Reconciliation
  const entityMatches = reconcileEntities(input);
  const acceptableMatches = entityMatches.filter(m => m.isAcceptable).length;
  stages[2].status = 'completed';
  stages[2].durationMs = 185;
  stages[2].details = `Cross-checked ${entityMatches.length} entity pairs (${acceptableMatches} aligned, ${entityMatches.length - acceptableMatches} discrepancies)`;

  // Stage 4: Risk Scoring & Decision
  const decisionResult = evaluateOnboardingDecision(input, ruleChecks, entityMatches);
  stages[3].status = 'completed';
  stages[3].durationMs = 95;
  stages[3].details = `Risk Score: ${decisionResult.riskScore}/100 (${decisionResult.riskTier}) -> ${decisionResult.status}`;

  // Stage 5: Action & Dispatch
  const failedRules = ruleChecks.filter(r => !r.passed);
  const failedEntities = entityMatches.filter(m => !m.isAcceptable);
  const vendorEmail = generateVendorCommunication(input, decisionResult.status, failedRules, failedEntities);

  let erpPayload = undefined;
  if (decisionResult.status === 'APPROVED') {
    const cleanPan = input.panNumber.trim().toUpperCase();
    erpPayload = {
      vendorMasterId: `VND-IN-${Math.floor(100000 + Math.random() * 900000)}`,
      legalName: input.vendorName,
      tradeName: input.tradeName,
      panMasked: `******${cleanPan.slice(-4)}`,
      gstin: input.gstin.trim().toUpperCase(),
      ifscCode: input.bankingInfo.ifscCode.trim().toUpperCase(),
      bankAccountMasked: `******${input.bankingInfo.accountNumber.slice(-4)}`,
      paymentTerms: 'NET 30',
      status: 'ACTIVE_PAYABLE' as const,
    };
    stages[4].details = `Created ERP Vendor Master payload (#${erpPayload.vendorMasterId}) for NEFT/RTGS payout activation`;
  } else {
    stages[4].details = `Drafted vendor clarification email (${vendorEmail?.actionItems.length || 0} action item(s))`;
  }
  stages[4].status = 'completed';
  stages[4].durationMs = 130;

  return {
    runId,
    submissionId: input.submissionId,
    vendorName: input.vendorName,
    evaluatedAt,
    status: decisionResult.status,
    riskScore: decisionResult.riskScore,
    riskTier: decisionResult.riskTier,
    summaryHeadline: decisionResult.summaryHeadline,
    summaryExplanation: decisionResult.summaryExplanation,
    extractionMeta: effectiveMeta,
    extractedSubmission: extractionMeta ? input : undefined,
    ruleChecks,
    entityMatches,
    stages,
    vendorFollowUpEmail: vendorEmail,
    erpSyncPayload: erpPayload,
  };
}
