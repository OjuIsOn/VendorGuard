import {
  DecisionStatus,
  EntityMatchResult,
  OnboardingDecision,
  RuleCheckResult,
  VendorSubmissionInput,
} from '@/types/vendor';

export function evaluateOnboardingDecision(
  input: VendorSubmissionInput,
  ruleChecks: RuleCheckResult[],
  entityMatches: EntityMatchResult[]
): {
  status: DecisionStatus;
  riskScore: number;
  riskTier: 'LOW' | 'MEDIUM' | 'HIGH';
  summaryHeadline: string;
  summaryExplanation: string;
} {
  let riskScore = 0;

  // 1. Accumulate penalties from failed deterministic rules
  for (const rule of ruleChecks) {
    if (!rule.passed) {
      riskScore += rule.scoreImpact;
    }
  }

  // 2. Accumulate penalties from entity reconciliation failures
  const hasCriticalBankMismatch = entityMatches.some(
    m => m.fieldComparison.includes('Bank Account Holder') && !m.isAcceptable
  );

  const hasEntityNameMismatch = entityMatches.some(
    m => m.fieldComparison.includes('Vendor Submission Name') && !m.isAcceptable
  );

  if (hasCriticalBankMismatch) {
    riskScore += 55; // Major fraud flag
  }

  if (hasEntityNameMismatch) {
    riskScore += 30;
  }

  // Cap score between 0 and 100
  riskScore = Math.min(100, Math.max(0, riskScore));

  // Determine Risk Tier
  let riskTier: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  if (riskScore >= 60) riskTier = 'HIGH';
  else if (riskScore >= 25) riskTier = 'MEDIUM';

  // Determine Final Decision Status
  let status: DecisionStatus = 'APPROVED';
  let summaryHeadline = '';
  let summaryExplanation = '';

  if (hasCriticalBankMismatch || riskScore >= 60) {
    status = 'REJECTED';
    summaryHeadline = 'High Risk Flagged — Discrepancies Require Compliance Intervention';
    summaryExplanation = hasCriticalBankMismatch
      ? `The banking account holder name does not correspond with the legal entity or trade name on file. This poses an immediate Business Email Compromise (BEC) payment risk. Automatic onboarding halted.`
      : `Multiple critical validation rules failed (Risk Score: ${riskScore}/100), including core tax or document integrity requirements.`;
  } else if (riskScore >= 25 || ruleChecks.some(r => !r.passed && r.severity === 'WARNING') || ruleChecks.some(r => !r.passed && r.ruleId.startsWith('INS'))) {
    status = 'PENDING';
    summaryHeadline = 'Pending Information — Action Required from Vendor';
    const failedNames = ruleChecks.filter(r => !r.passed).map(r => r.name).join(', ');
    summaryExplanation = `The submission is structurally credible, but specific compliance prerequisites are unresolved: ${failedNames}. An automated clarification request has been generated for the vendor.`;
  } else {
    status = 'APPROVED';
    summaryHeadline = 'Verified & Approved for Accounts Payable Integration';
    summaryExplanation = `All regulatory, banking, and insurance requirements satisfied. Entity identities across W-9, banking, and insurance certificates reconciled with 0 high-severity flags.`;
  }

  return {
    status,
    riskScore,
    riskTier,
    summaryHeadline,
    summaryExplanation,
  };
}
