import { AuditLogEntry, OnboardingDecision } from '@/types/vendor';

let runHistory: AuditLogEntry[] = [
  {
    runId: 'RUN-IN89X1-410',
    vendorName: 'Tata Elxsi Engineering Services Ltd',
    submissionDate: '2026-11-27T14:32:00Z',
    status: 'APPROVED',
    riskScore: 0,
    criticalFlagsCount: 0,
    warningFlagsCount: 0,
    scenarioTag: 'Clean KYC',
  },
  {
    runId: 'RUN-IN89X2-105',
    vendorName: 'Deccan Agro Exports LLP',
    submissionDate: '2026-11-28T09:12:00Z',
    status: 'PENDING',
    riskScore: 65,
    criticalFlagsCount: 2,
    warningFlagsCount: 0,
    scenarioTag: 'GSTIN State Mismatch',
  },
  {
    runId: 'RUN-IN89X3-994',
    vendorName: 'Vayu Cloud Technologies Pvt Ltd',
    submissionDate: '2026-11-28T16:45:00Z',
    status: 'REJECTED',
    riskScore: 75,
    criticalFlagsCount: 1,
    warningFlagsCount: 1,
    scenarioTag: 'Cheque Beneficiary Mismatch',
  },
  {
    runId: 'RUN-IN89X4-302',
    vendorName: 'Zoho Corp Private Limited',
    submissionDate: '2026-11-29T11:20:00Z',
    status: 'APPROVED',
    riskScore: 0,
    criticalFlagsCount: 0,
    warningFlagsCount: 0,
    scenarioTag: 'Annual Vendor Renewal',
  },
];

export function getHistory(): AuditLogEntry[] {
  return [...runHistory];
}

export function recordRun(decision: OnboardingDecision, scenarioTag?: string): void {
  const criticalCount =
    decision.ruleChecks.filter(r => !r.passed && r.severity === 'CRITICAL').length +
    decision.entityMatches.filter(m => !m.isAcceptable).length;

  const warningCount = decision.ruleChecks.filter(r => !r.passed && r.severity === 'WARNING').length;

  const entry: AuditLogEntry = {
    runId: decision.runId,
    vendorName: decision.vendorName,
    submissionDate: decision.evaluatedAt,
    status: decision.status,
    riskScore: decision.riskScore,
    criticalFlagsCount: criticalCount,
    warningFlagsCount: warningCount,
    scenarioTag: scenarioTag || 'Live Run',
  };

  runHistory = [entry, ...runHistory];
}
