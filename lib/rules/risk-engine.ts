import {
  DecisionStatus,
  EntityMatchResult,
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

  for (const rule of ruleChecks) {
    if (!rule.passed) {
      riskScore += rule.scoreImpact;
    }
  }

  const hasCriticalBankMismatch = entityMatches.some(
    m => m.fieldComparison.includes('Bank Account Holder') && !m.isAcceptable
  );

  const hasEntityNameMismatch = entityMatches.some(
    m => m.fieldComparison.includes('Vendor Name') && !m.isAcceptable
  );

  if (hasCriticalBankMismatch) {
    riskScore += 55;
  }

  if (hasEntityNameMismatch) {
    riskScore += 30;
  }

  riskScore = Math.min(100, Math.max(0, riskScore));

  let riskTier: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  if (riskScore >= 60) riskTier = 'HIGH';
  else if (riskScore >= 25) riskTier = 'MEDIUM';

  let status: DecisionStatus = 'APPROVED';
  let summaryHeadline = '';
  let summaryExplanation = '';

  if (hasCriticalBankMismatch || hasEntityNameMismatch || riskScore >= 80) {
    status = 'REJECTED';
    summaryHeadline = 'High Risk Flagged — Potential Payment Diversion / Identity Mismatch';
    summaryExplanation = hasCriticalBankMismatch
      ? `The cancelled cheque account holder does not match the legal or trade name on PAN/GST records. Onboarding halted immediately to prevent payment diversion fraud.`
      : `Severe identity or statutory compliance conflicts detected (Risk Score: ${riskScore}/100). Manual compliance review required.`;
  } else if (riskScore >= 20 || ruleChecks.some(r => !r.passed)) {
    status = 'PENDING';
    summaryHeadline = 'Pending Clarification — Action Required from Vendor';
    const failedNames = ruleChecks.filter(r => !r.passed).map(r => r.name).join(', ');
    summaryExplanation = `Core identity looks credible, but specific compliance gaps must be fixed before payout activation: ${failedNames}. An itemized vendor follow-up email has been drafted.`;
  } else {
    status = 'APPROVED';
    summaryHeadline = 'Verified & Approved for Accounts Payable Master';
    summaryExplanation = `All PAN, GSTIN, IFSC, and KYC document checks passed. Legal entity, trade name, and bank beneficiary reconciled with zero discrepancies.`;
  }

  return {
    status,
    riskScore,
    riskTier,
    summaryHeadline,
    summaryExplanation,
  };
}
