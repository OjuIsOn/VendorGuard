import { AuditLogEntry, OnboardingDecision } from '@/types/vendor';

// In-memory run store initialized with realistic prior audit log entries
let runHistory: AuditLogEntry[] = [
  {
    runId: 'RUN-M89X21-410',
    vendorName: 'Datadog Cloud Services Inc',
    submissionDate: '2026-11-27T14:32:00Z',
    status: 'APPROVED',
    riskScore: 0,
    criticalFlagsCount: 0,
    warningFlagsCount: 0,
    scenarioTag: 'Enterprise SaaS',
  },
  {
    runId: 'RUN-M89X22-105',
    vendorName: 'Summit Peak Logistics LLC',
    submissionDate: '2026-11-28T09:12:00Z',
    status: 'PENDING',
    riskScore: 35,
    criticalFlagsCount: 0,
    warningFlagsCount: 2,
    scenarioTag: 'Missing W-9 Signature',
  },
  {
    runId: 'RUN-M89X23-994',
    vendorName: 'QuickPay Merchant Services',
    submissionDate: '2026-11-28T16:45:00Z',
    status: 'REJECTED',
    riskScore: 85,
    criticalFlagsCount: 2,
    warningFlagsCount: 1,
    scenarioTag: 'Flagged Neo-bank Routing',
  },
  {
    runId: 'RUN-M89X24-302',
    vendorName: 'NexGen Cyber Security Corp',
    submissionDate: '2026-11-29T11:20:00Z',
    status: 'APPROVED',
    riskScore: 5,
    criticalFlagsCount: 0,
    warningFlagsCount: 1,
    scenarioTag: 'Annual Renewal',
  },
];

export function getHistory(): AuditLogEntry[] {
  return [...runHistory];
}

export function recordRun(decision: OnboardingDecision, scenarioTag?: string): void {
  const criticalCount = decision.ruleChecks.filter(r => !r.passed && r.severity === 'CRITICAL').length +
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
