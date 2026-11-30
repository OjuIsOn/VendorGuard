import { RuleCheckResult, VendorSubmissionInput } from '@/types/vendor';

/**
 * Validates US Federal ABA Routing Transit Number using Federal Reserve checksum.
 * Algorithm: (3*(d1 + d4 + d7) + 7*(d2 + d5 + d8) + 1*(d3 + d6 + d9)) mod 10 === 0
 */
export function validateAbaRoutingNumber(routing: string): { isValid: boolean; reason: string } {
  const clean = routing.replace(/\D/g, '');
  if (clean.length !== 9) {
    return { isValid: false, reason: `Routing number must be exactly 9 digits (received: ${clean.length} digits)` };
  }

  const d = clean.split('').map(Number);
  const checksum = (
    3 * (d[0] + d[3] + d[6]) +
    7 * (d[1] + d[4] + d[7]) +
    1 * (d[2] + d[5] + d[8])
  ) % 10;

  if (checksum !== 0) {
    return { isValid: false, reason: `Failed Federal Reserve Modulo-10 checksum algorithm (checksum remainder: ${checksum})` };
  }

  return { isValid: true, reason: 'Valid ABA routing transit number' };
}

/**
 * Validates US Employer Identification Number (EIN) format & standard prefix range
 */
export function validateUsEin(ein: string): { isValid: boolean; reason: string } {
  const clean = ein.replace(/[^\d-]/g, '');
  const pattern = /^\d{2}-\d{7}$/;
  const barePattern = /^\d{9}$/;

  if (!pattern.test(clean) && !barePattern.test(clean)) {
    return { isValid: false, reason: 'EIN must be formatted as XX-XXXXXXX or 9 consecutive digits' };
  }

  const prefix = clean.substring(0, 2);
  // IRS valid prefix checks (00, 07, 08, 09, 17, 18, 19, 28, 29, 49, 78, 79, 89 are invalid IRS prefixes)
  const invalidPrefixes = ['00', '07', '08', '09', '17', '18', '19', '28', '29', '49', '78', '79', '89'];
  if (invalidPrefixes.includes(prefix)) {
    return { isValid: false, reason: `Prefix '${prefix}' is not an authorized IRS campus issuing prefix` };
  }

  return { isValid: true, reason: 'Valid US EIN structure and issuing prefix' };
}

/**
 * Validates UK / EU VAT formats
 */
export function validateVatNumber(vat: string, country: string): { isValid: boolean; reason: string } {
  const clean = vat.replace(/[\s-]/g, '').toUpperCase();
  if (country === 'United Kingdom' || country === 'UK') {
    const ukRegex = /^GB(\d{9}|\d{12}|GD\d{3}|HA\d{3})$/;
    if (!ukRegex.test(clean)) {
      return { isValid: false, reason: `Invalid UK VAT registration format: Expected 'GB' followed by 9 digits` };
    }
    return { isValid: true, reason: 'Valid UK HMRC VAT registration syntax' };
  }

  if (clean.length < 8 || clean.length > 14) {
    return { isValid: false, reason: `International VAT format out of range (${clean.length} chars)` };
  }

  return { isValid: true, reason: 'Valid VAT identifier syntax' };
}

/**
 * Runs all deterministic compliance checks against the submission and extracted document metadata
 */
export function runDeterministicChecks(input: VendorSubmissionInput): RuleCheckResult[] {
  const results: RuleCheckResult[] = [];
  const currentDate = new Date('2026-12-01'); // Fixed benchmark date for repeatable evaluations

  // 1. Tax Identifier Rule
  if (input.country === 'United States' || input.country === 'US') {
    const einCheck = validateUsEin(input.taxId);
    results.push({
      ruleId: 'TAX-001',
      category: 'TAX_COMPLIANCE',
      name: 'US Tax ID (EIN) Verification',
      description: 'Checks IRS EIN formatting and campus issuance validity',
      passed: einCheck.isValid,
      severity: einCheck.isValid ? 'INFO' : 'CRITICAL',
      scoreImpact: einCheck.isValid ? 0 : 35,
      evidence: `Tax ID '${input.taxId}' submitted for US entity. ${einCheck.reason}`,
      recommendedAction: einCheck.isValid ? undefined : 'Request certified IRS CP-575 confirmation notice or updated W-9.',
    });
  } else {
    // Non-US entity
    const vatCheck = validateVatNumber(input.taxId, input.country);
    results.push({
      ruleId: 'TAX-002',
      category: 'TAX_COMPLIANCE',
      name: 'Cross-Border VAT Registration Check',
      description: 'Checks foreign business tax registration format',
      passed: vatCheck.isValid,
      severity: vatCheck.isValid ? 'INFO' : 'CRITICAL',
      scoreImpact: vatCheck.isValid ? 0 : 35,
      evidence: `Tax ID '${input.taxId}' submitted for ${input.country}. ${vatCheck.reason}`,
      recommendedAction: vatCheck.isValid ? undefined : 'Require valid local national tax or VAT certificate.',
    });
  }

  // 2. Bank Routing Transit Check
  const routingCheck = validateAbaRoutingNumber(input.bankingInfo.routingNumber);
  const isHighRiskRouting = ['026014842', '124085066'].includes(input.bankingInfo.routingNumber.replace(/\D/g, ''));
  
  results.push({
    ruleId: 'BANK-001',
    category: 'BANKING_SECURITY',
    name: 'ABA Routing Transit Number Checksum',
    description: 'Federal Reserve Modulo-10 checksum validation',
    passed: routingCheck.isValid && !isHighRiskRouting,
    severity: (!routingCheck.isValid || isHighRiskRouting) ? 'CRITICAL' : 'INFO',
    scoreImpact: !routingCheck.isValid ? 40 : (isHighRiskRouting ? 25 : 0),
    evidence: `Routing number ${input.bankingInfo.routingNumber}. ${routingCheck.reason}${isHighRiskRouting ? ' [HIGH_RISK_FINTECH_ROUTING]' : ''}`,
    recommendedAction: routingCheck.isValid ? undefined : 'Request an official direct deposit authorization letter stamped by the bank.',
  });

  // 3. Document Completeness & Presence Checks
  const docTypes = input.documents.map(d => d.type);
  const hasTaxForm = docTypes.includes('w9') || docTypes.includes('w8_bene');
  const hasBankProof = docTypes.includes('voided_check');
  const hasCoi = docTypes.includes('coi');

  results.push({
    ruleId: 'DOC-001',
    category: 'DOCUMENT_INTEGRITY',
    name: 'Mandatory Tax Form Compliance',
    description: 'Validates presence of appropriate tax certification (W-9 or W-8BEN-E)',
    passed: hasTaxForm,
    severity: hasTaxForm ? 'INFO' : 'CRITICAL',
    scoreImpact: hasTaxForm ? 0 : 30,
    evidence: hasTaxForm ? `Tax form attached: ${docTypes.filter(t => t.includes('w')).join(', ')}` : 'No W-9 or W-8BEN-E attached',
    recommendedAction: hasTaxForm ? undefined : 'Vendor must submit a signed IRS Form W-9 (or W-8BEN-E for foreign vendors).',
  });

  results.push({
    ruleId: 'DOC-002',
    category: 'DOCUMENT_INTEGRITY',
    name: 'Banking Verification Document',
    description: 'Requires voided check or bank confirmation letter',
    passed: hasBankProof,
    severity: hasBankProof ? 'INFO' : 'CRITICAL',
    scoreImpact: hasBankProof ? 0 : 35,
    evidence: hasBankProof ? 'Voided check or formal bank letter provided' : 'Missing banking proof attachment',
    recommendedAction: hasBankProof ? undefined : 'Upload a voided check or certified bank specification letter.',
  });

  // 4. Insurance Policy Coverage Checks (COI)
  const coiDoc = input.documents.find(d => d.type === 'coi');
  if (coiDoc && coiDoc.extractedFields) {
    const expDateStr = coiDoc.extractedFields.expirationDate;
    const policyExpDate = expDateStr ? new Date(expDateStr) : null;
    const isExpired = policyExpDate ? policyExpDate < currentDate : true;
    const generalAggregate = coiDoc.extractedFields.generalAggregateLimit || 0;
    const meetsCoverage = generalAggregate >= 2000000;

    results.push({
      ruleId: 'INS-001',
      category: 'INSURANCE_POLICY',
      name: 'Certificate of Insurance Validity & Expiration',
      description: 'Verifies active commercial general liability insurance policy',
      passed: !isExpired,
      severity: isExpired ? 'WARNING' : 'INFO',
      scoreImpact: isExpired ? 25 : 0,
      evidence: policyExpDate ? `Policy expiration: ${expDateStr} (Reference date: 2026-12-01). Status: ${isExpired ? 'EXPIRED' : 'ACTIVE'}` : 'Missing expiration date on certificate',
      recommendedAction: isExpired ? 'Request renewed ACORD 25 Certificate of Insurance with current policy term.' : undefined,
    });

    results.push({
      ruleId: 'INS-002',
      category: 'INSURANCE_POLICY',
      name: 'Commercial Liability Minimum Coverage Limit',
      description: 'Ensures minimum $2,000,000 General Aggregate liability coverage',
      passed: meetsCoverage,
      severity: meetsCoverage ? 'INFO' : 'WARNING',
      scoreImpact: meetsCoverage ? 0 : 15,
      evidence: `Reported General Aggregate: $${(generalAggregate).toLocaleString()} (Required: $2,000,000)`,
      recommendedAction: meetsCoverage ? undefined : 'Notify vendor that minimum commercial aggregate requirement is $2,000,000.',
    });
  } else {
    results.push({
      ruleId: 'INS-003',
      category: 'INSURANCE_POLICY',
      name: 'Commercial Insurance Requirement',
      description: 'Verifies Certificate of Insurance presence',
      passed: false,
      severity: 'WARNING',
      scoreImpact: 20,
      evidence: 'No Certificate of Insurance (COI) attached to submission',
      recommendedAction: 'Request standard ACORD 25 Certificate of Insurance naming company as Additional Insured.',
    });
  }

  // 5. Cross-Border Tax Treaty Form Verification
  if ((input.country !== 'United States' && input.country !== 'US') && docTypes.includes('w9')) {
    results.push({
      ruleId: 'TAX-003',
      category: 'TAX_COMPLIANCE',
      name: 'Foreign Entity Tax Withholding Document',
      description: 'Foreign vendors must submit W-8BEN-E, not US domestic W-9',
      passed: false,
      severity: 'CRITICAL',
      scoreImpact: 35,
      evidence: `Vendor is incorporated in ${input.country} but submitted a US domestic Form W-9 instead of W-8BEN-E`,
      recommendedAction: 'Vendor must complete Form W-8BEN-E (Certificate of Status of Beneficial Owner for United States Tax Withholding).',
    });
  }

  return results;
}
