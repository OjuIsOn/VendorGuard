import { IndianEntityType, RuleCheckResult, VendorSubmissionInput } from '@/types/vendor';

// Standard GST State Codes (India)
const GST_STATE_CODES: Record<string, string> = {
  '06': 'Haryana',
  '07': 'Delhi',
  '09': 'Uttar Pradesh',
  '19': 'West Bengal',
  '24': 'Gujarat',
  '27': 'Maharashtra',
  '29': 'Karnataka',
  '33': 'Tamil Nadu',
  '36': 'Telangana',
};

// Maps 4th character of Indian PAN to expected legal entity type
const PAN_ENTITY_MAP: Record<IndianEntityType, string[]> = {
  'Private Limited': ['C'],
  'Public Limited': ['C'],
  'LLP': ['F'],
  'Partnership': ['F'],
  'Proprietorship': ['P'],
};

/**
 * Validates Indian PAN format (AAAAA9999A) and checks the 4th character entity code.
 */
export function validatePan(
  pan: string,
  entityType: IndianEntityType
): { isValid: boolean; reason: string } {
  const clean = pan.trim().toUpperCase();
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

  if (!panRegex.test(clean)) {
    return {
      isValid: false,
      reason: `Invalid PAN syntax '${clean}'. Expected 10-character format (e.g. AABCM1234K).`,
    };
  }

  const fourthChar = clean[3];
  const expectedChars = PAN_ENTITY_MAP[entityType] || [];
  if (expectedChars.length > 0 && !expectedChars.includes(fourthChar)) {
    return {
      isValid: false,
      reason: `PAN 4th character '${fourthChar}' does not match declared entity type '${entityType}' (expected '${expectedChars.join('/')}')`,
    };
  }

  return {
    isValid: true,
    reason: `Valid 10-char PAN structure; entity code '${fourthChar}' matches ${entityType}`,
  };
}

/**
 * Validates 15-character Indian GSTIN:
 * - Syntax check
 * - Embedded PAN (chars 3..12) must match submitted PAN
 * - First 2 digits must match the declared state
 */
export function validateGstin(
  gstin: string,
  pan: string,
  declaredState: string
): { isValid: boolean; reason: string } {
  const cleanGstin = gstin.trim().toUpperCase();
  const cleanPan = pan.trim().toUpperCase();
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  if (!gstinRegex.test(cleanGstin)) {
    return {
      isValid: false,
      reason: `Invalid 15-digit GSTIN format '${cleanGstin}'.`,
    };
  }

  const embeddedPan = cleanGstin.substring(2, 12);
  if (embeddedPan !== cleanPan) {
    return {
      isValid: false,
      reason: `Embedded PAN inside GSTIN (${embeddedPan}) does not match submitted PAN (${cleanPan}).`,
    };
  }

  const stateCode = cleanGstin.substring(0, 2);
  const expectedState = GST_STATE_CODES[stateCode];
  if (expectedState && declaredState && expectedState.toLowerCase() !== declaredState.trim().toLowerCase()) {
    return {
      isValid: false,
      reason: `GSTIN state code '${stateCode}' belongs to ${expectedState}, which conflicts with declared state '${declaredState}'.`,
    };
  }

  return {
    isValid: true,
    reason: `Valid GSTIN; state code '${stateCode}' (${expectedState || declaredState}) and embedded PAN match`,
  };
}

/**
 * Validates RBI IFSC Code format: 4 bank letters + '0' + 6 branch characters.
 */
export function validateIfsc(ifsc: string): { isValid: boolean; reason: string } {
  const clean = ifsc.trim().toUpperCase();
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

  if (!ifscRegex.test(clean)) {
    return {
      isValid: false,
      reason: `Invalid IFSC '${clean}'. Must be 11 characters with '0' as the 5th character (e.g. HDFC0000240).`,
    };
  }

  return {
    isValid: true,
    reason: `Valid 11-char RBI IFSC format (Bank prefix: ${clean.substring(0, 4)})`,
  };
}

/**
 * Runs all deterministic Indian compliance checks on the vendor submission.
 */
export function runDeterministicChecks(input: VendorSubmissionInput): RuleCheckResult[] {
  const results: RuleCheckResult[] = [];

  // 1. PAN Check
  const panCheck = validatePan(input.panNumber, input.entityType);
  results.push({
    ruleId: 'TAX-001',
    category: 'TAX_COMPLIANCE',
    name: 'PAN Format & Entity Constitution Check',
    description: 'Verifies 10-char PAN syntax and 4th-character entity classification',
    passed: panCheck.isValid,
    severity: panCheck.isValid ? 'INFO' : 'CRITICAL',
    scoreImpact: panCheck.isValid ? 0 : 35,
    evidence: panCheck.reason,
    recommendedAction: panCheck.isValid
      ? undefined
      : 'Submit a valid company/entity PAN card matching your registered business constitution.',
  });

  // 2. GSTIN Check (Embedded PAN + State Code)
  const gstCheck = validateGstin(input.gstin, input.panNumber, input.state);
  results.push({
    ruleId: 'TAX-002',
    category: 'TAX_COMPLIANCE',
    name: 'GSTIN Structure, State & Embedded PAN Check',
    description: 'Verifies 15-char GSTIN syntax, state code alignment, and embedded PAN match',
    passed: gstCheck.isValid,
    severity: gstCheck.isValid ? 'INFO' : 'CRITICAL',
    scoreImpact: gstCheck.isValid ? 0 : 35,
    evidence: gstCheck.reason,
    recommendedAction: gstCheck.isValid
      ? undefined
      : 'Provide a valid GST Registration Certificate (REG-06) matching your PAN and state of operation.',
  });

  // 3. IFSC & Corporate Account Type Check
  const ifscCheck = validateIfsc(input.bankingInfo.ifscCode);
  const isPersonalSavingsForCompany =
    (input.entityType === 'Private Limited' || input.entityType === 'Public Limited' || input.entityType === 'LLP') &&
    input.bankingInfo.accountType === 'Savings';

  results.push({
    ruleId: 'BANK-001',
    category: 'BANKING_SECURITY',
    name: 'RBI IFSC Code & Account Type Check',
    description: 'Checks 11-char IFSC structure and ensures corporate entities use a Current account',
    passed: ifscCheck.isValid && !isPersonalSavingsForCompany,
    severity: !ifscCheck.isValid ? 'CRITICAL' : isPersonalSavingsForCompany ? 'WARNING' : 'INFO',
    scoreImpact: !ifscCheck.isValid ? 40 : isPersonalSavingsForCompany ? 20 : 0,
    evidence: `${ifscCheck.reason}${
      isPersonalSavingsForCompany ? ` | WARNING: ${input.entityType} declared a Savings account instead of Current account` : ''
    }`,
    recommendedAction:
      ifscCheck.isValid && !isPersonalSavingsForCompany
        ? undefined
        : 'Provide an active corporate Current Account cancelled cheque with a valid 11-character IFSC.',
  });

  // 4. Mandatory Documents Check
  const docTypes = input.documents.map(d => d.type);
  const hasPanDoc = docTypes.includes('pan_card');
  const hasGstDoc = docTypes.includes('gst_certificate');
  const hasChequeDoc = docTypes.includes('cancelled_cheque');

  results.push({
    ruleId: 'DOC-001',
    category: 'DOCUMENT_INTEGRITY',
    name: 'Mandatory KYC Document Completeness',
    description: 'Requires PAN Card, GST Certificate (REG-06), and Cancelled Cheque',
    passed: hasPanDoc && hasGstDoc && hasChequeDoc,
    severity: hasPanDoc && hasGstDoc && hasChequeDoc ? 'INFO' : 'CRITICAL',
    scoreImpact: hasPanDoc && hasGstDoc && hasChequeDoc ? 0 : 30,
    evidence: `Attached: ${docTypes.join(', ') || 'none'}${
      !hasChequeDoc ? ' (Missing: cancelled_cheque)' : ''
    }${!hasGstDoc ? ' (Missing: gst_certificate)' : ''}${
      !hasPanDoc ? ' (Missing: pan_card)' : ''
    }`,
    recommendedAction:
      hasPanDoc && hasGstDoc && hasChequeDoc
        ? undefined
        : 'Upload all mandatory onboarding documents: PAN Card, GST Certificate (REG-06), and Cancelled Cheque.',
  });

  // 5. GST Certificate Status Check (from extracted fields)
  const gstDoc = input.documents.find(d => d.type === 'gst_certificate');
  if (gstDoc) {
    const regStatus = gstDoc.extractedFields?.registrationStatus || 'Active';
    const isGstActive = regStatus.toLowerCase() === 'active';
    results.push({
      ruleId: 'ENT-001',
      category: 'ENTITY_STATUS',
      name: 'GST Certificate Status Check',
      description: 'Ensures submitted GST certificate is Active (not Suspended or Cancelled)',
      passed: isGstActive,
      severity: isGstActive ? 'INFO' : 'CRITICAL',
      scoreImpact: isGstActive ? 0 : 35,
      evidence: `Extracted GST Registration Status: ${regStatus}`,
      recommendedAction: isGstActive
        ? undefined
        : 'GST registration is marked as Suspended/Cancelled. Share an active GST REG-06 certificate or revival order.',
    });
  }

  return results;
}
