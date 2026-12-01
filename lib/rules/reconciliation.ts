import { EntityMatchResult, VendorSubmissionInput } from '@/types/vendor';

/**
 * Normalizes Indian company names for comparison:
 * Standardizes Pvt Ltd / Private Limited, LLP, Ltd, and punctuation.
 */
export function normalizeEntityName(name: string): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/[,\.\-\/\\#]/g, ' ')
    .replace(/\bprivate limited\b/g, 'pvt ltd')
    .replace(/\bpvt\.?\s*ltd\.?\b/g, 'pvt ltd')
    .replace(/\blimited liability partnership\b/g, 'llp')
    .replace(/\blimited\b/g, 'ltd')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Computes token overlap similarity between two normalized company names.
 */
export function calculateSimilarity(str1: string, str2: string): number {
  const norm1 = normalizeEntityName(str1);
  const norm2 = normalizeEntityName(str2);

  if (norm1 === norm2) return 1.0;
  if (!norm1 || !norm2) return 0.0;

  const words1 = new Set(norm1.split(' '));
  const words2 = new Set(norm2.split(' '));
  const words1Arr = Array.from(words1);
  const words2Arr = Array.from(words2);

  const intersection = new Set(words1Arr.filter(x => words2.has(x)));
  const union = new Set([...words1Arr, ...words2Arr]);

  if (union.size === 0) return 0;
  const jaccard = intersection.size / union.size;

  if (norm1.includes(norm2) || norm2.includes(norm1)) {
    return Math.max(jaccard, 0.85);
  }

  return jaccard;
}

/**
 * Reconciles vendor identity across:
 * - Submission Form Vendor Name
 * - GST Certificate (Legal Name vs Trade Name)
 * - PAN Card Holder Name
 * - Cancelled Cheque Account Beneficiary
 */
export function reconcileEntities(input: VendorSubmissionInput): EntityMatchResult[] {
  const results: EntityMatchResult[] = [];

  const gstDoc = input.documents.find(d => d.type === 'gst_certificate');
  const panDoc = input.documents.find(d => d.type === 'pan_card');
  const chequeDoc = input.documents.find(d => d.type === 'cancelled_cheque');

  const gstLegalName = gstDoc?.extractedFields?.legalName || '';
  const gstTradeName = gstDoc?.extractedFields?.tradeName || '';
  const panName = panDoc?.extractedFields?.nameOnPan || '';
  const chequeBeneficiary =
    chequeDoc?.extractedFields?.accountHolderName || input.bankingInfo.accountHolderName || '';

  // 1. Submission Name vs GST Certificate (Legal Name or Trade Name)
  if (gstDoc) {
    const legalSim = calculateSimilarity(input.vendorName, gstLegalName);
    const tradeSim = gstTradeName ? calculateSimilarity(input.vendorName, gstTradeName) : 0;

    if (legalSim >= 0.85) {
      results.push({
        fieldComparison: 'Vendor Name vs GST Legal Name',
        submittedValue: input.vendorName,
        documentValue: gstLegalName,
        matchType: 'EXACT',
        confidence: legalSim,
        isAcceptable: true,
        notes: 'Submitted vendor name matches the Legal Name on GST Certificate (REG-06).',
      });
    } else if (tradeSim >= 0.85) {
      results.push({
        fieldComparison: 'Vendor Name vs GST Trade Name',
        submittedValue: input.vendorName,
        documentValue: `${gstLegalName} (Trade Name: ${gstTradeName})`,
        matchType: 'TRADE_NAME_RESOLVED',
        confidence: tradeSim,
        isAcceptable: true,
        notes: `Vendor operates under Trade Name '${gstTradeName}', legally registered under '${gstLegalName}' on GST REG-06.`,
      });
    } else {
      results.push({
        fieldComparison: 'Vendor Name vs GST Legal Name',
        submittedValue: input.vendorName,
        documentValue: gstLegalName || 'N/A',
        matchType: 'MISMATCH',
        confidence: legalSim,
        isAcceptable: false,
        notes: `Discrepancy: Submitted '${input.vendorName}' does not match GST Legal Name '${gstLegalName}' or Trade Name '${gstTradeName || 'none'}'.`,
      });
    }
  }

  // 2. Cancelled Cheque Account Holder vs Verified Vendor Entity (Critical Anti-Fraud Check)
  if (chequeBeneficiary) {
    const chequeVsSubmitted = calculateSimilarity(input.vendorName, chequeBeneficiary);
    const chequeVsLegal = gstLegalName ? calculateSimilarity(gstLegalName, chequeBeneficiary) : chequeVsSubmitted;
    const chequeVsPan = panName ? calculateSimilarity(panName, chequeBeneficiary) : 0;

    const isDirectMatch = chequeVsSubmitted >= 0.85 || chequeVsPan >= 0.85;
    const isTradeParentMatch = gstLegalName && chequeVsLegal >= 0.85;

    if (isDirectMatch) {
      results.push({
        fieldComparison: 'Bank Account Holder vs Verified Vendor Entity',
        submittedValue: input.bankingInfo.accountHolderName,
        documentValue: chequeBeneficiary,
        matchType: 'EXACT',
        confidence: Math.max(chequeVsSubmitted, chequeVsPan),
        isAcceptable: true,
        notes: 'Cancelled cheque beneficiary matches the verified vendor entity.',
      });
    } else if (isTradeParentMatch) {
      results.push({
        fieldComparison: 'Bank Account Holder vs Registered Legal Entity',
        submittedValue: input.bankingInfo.accountHolderName,
        documentValue: chequeBeneficiary,
        matchType: 'TRADE_NAME_RESOLVED',
        confidence: chequeVsLegal,
        isAcceptable: true,
        notes: `Bank account is held under registered legal entity '${chequeBeneficiary}', matching GST Legal Name for trade name '${input.vendorName}'.`,
      });
    } else {
      results.push({
        fieldComparison: 'Bank Account Holder vs Verified Vendor Entity',
        submittedValue: input.bankingInfo.accountHolderName,
        documentValue: chequeBeneficiary,
        matchType: 'MISMATCH',
        confidence: Math.max(chequeVsSubmitted, chequeVsLegal),
        isAcceptable: false,
        notes: `CRITICAL FRAUD ALERT: Cancelled cheque beneficiary '${chequeBeneficiary}' does NOT match vendor '${input.vendorName}' or legal entity '${gstLegalName || panName || 'N/A'}'. Possible payment diversion.`,
      });
    }
  }

  // 3. PAN Card Name vs GST Legal Name
  if (panDoc && panName && gstLegalName) {
    const panVsGst = calculateSimilarity(panName, gstLegalName);
    const acceptable = panVsGst >= 0.85;
    results.push({
      fieldComparison: 'PAN Card Name vs GST Legal Name',
      submittedValue: panName,
      documentValue: gstLegalName,
      matchType: acceptable ? 'SEMANTIC_EQUIVALENT' : 'MISMATCH',
      confidence: panVsGst,
      isAcceptable: acceptable,
      notes: acceptable
        ? `PAN holder name '${panName}' aligns with GST Legal Name '${gstLegalName}'.`
        : `PAN holder name '${panName}' does not match GST Legal Name '${gstLegalName}'.`,
    });
  }

  return results;
}
