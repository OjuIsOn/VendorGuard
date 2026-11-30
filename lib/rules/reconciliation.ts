import { EntityMatchResult, VendorSubmissionInput } from '@/types/vendor';

/**
 * Normalizes company names for robust comparison:
 * Strips punctuation, trims whitespace, standardizes common corporate abbreviations
 * (e.g. "LLC", "L.L.C.", "INC", "INCORPORATED", "CORP", "CORPORATION", "LTD")
 */
export function normalizeEntityName(name: string): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/[,\.\-\/\\#]/g, ' ')
    .replace(/\bincorporated\b/g, 'inc')
    .replace(/\bcorporation\b/g, 'corp')
    .replace(/\blimited liability company\b/g, 'llc')
    .replace(/\blimited\b/g, 'ltd')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculates Jaccard / Levenshtein-like similarity between normalized tokens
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

  // Check substring containment
  if (norm1.includes(norm2) || norm2.includes(norm1)) {
    return Math.max(jaccard, 0.85);
  }

  return jaccard;
}

/**
 * Reconciles the submitted vendor details across all attached documents:
 * - W-9 Legal Name & DBA
 * - Voided Check Account Holder
 * - COI Insured Party
 */
export function reconcileEntities(input: VendorSubmissionInput): EntityMatchResult[] {
  const results: EntityMatchResult[] = [];

  const w9Doc = input.documents.find(d => d.type === 'w9');
  const bankDoc = input.documents.find(d => d.type === 'voided_check');
  const coiDoc = input.documents.find(d => d.type === 'coi');

  const w9LegalName = w9Doc?.extractedFields?.legalName || '';
  const w9Dba = w9Doc?.extractedFields?.dba || '';
  const bankHolderName = bankDoc?.extractedFields?.accountHolderName || input.bankingInfo.accountHolderName || '';
  const coiInsuredName = coiDoc?.extractedFields?.insuredName || '';

  // 1. Reconcile Submission Name with W-9 Legal / DBA Name
  if (w9Doc) {
    const legalSim = calculateSimilarity(input.vendorName, w9LegalName);
    const dbaSim = w9Dba ? calculateSimilarity(input.vendorName, w9Dba) : 0;

    if (legalSim >= 0.9) {
      results.push({
        fieldComparison: 'Vendor Submission Name vs W-9 Legal Entity (Box 1)',
        submittedValue: input.vendorName,
        documentValue: w9LegalName,
        matchType: 'EXACT',
        confidence: legalSim,
        isAcceptable: true,
        notes: 'Submitted vendor name matches W-9 legal entity name directly.',
      });
    } else if (dbaSim >= 0.85) {
      // Legit DBA trade name scenario
      results.push({
        fieldComparison: 'Vendor Submission Name vs W-9 Business/DBA Name (Box 2)',
        submittedValue: input.vendorName,
        documentValue: `${w9LegalName} (DBA: ${w9Dba})`,
        matchType: 'DBA_RESOLVED',
        confidence: dbaSim,
        isAcceptable: true,
        notes: `Vendor operates under trade name (DBA) '${w9Dba}' registered under legal parent '${w9LegalName}'. Compliant structure.`,
      });
    } else {
      results.push({
        fieldComparison: 'Vendor Submission Name vs W-9 Entity Name',
        submittedValue: input.vendorName,
        documentValue: w9LegalName || 'N/A',
        matchType: 'MISMATCH',
        confidence: legalSim,
        isAcceptable: false,
        notes: `Discrepancy: Submitted '${input.vendorName}' does not match W-9 entity '${w9LegalName}' (DBA: '${w9Dba || 'none'}').`,
      });
    }
  }

  // 2. Reconcile Banking Account Holder with Legal Entity & Submission (CRITICAL ANTI-FRAUD CHECK)
  if (bankHolderName) {
    const bankVsSubmittedSim = calculateSimilarity(input.vendorName, bankHolderName);
    const bankVsLegalSim = w9LegalName ? calculateSimilarity(w9LegalName, bankHolderName) : bankVsSubmittedSim;

    // Check if bank account belongs to either the legal entity or the DBA
    const isDirectMatch = bankVsSubmittedSim >= 0.85 || bankVsLegalSim >= 0.85;
    const isDbaBankMatch = (w9LegalName && bankVsLegalSim >= 0.85) || (w9Dba && calculateSimilarity(w9Dba, bankHolderName) >= 0.85);

    if (isDirectMatch) {
      results.push({
        fieldComparison: 'Bank Account Holder vs Verified Vendor Entity',
        submittedValue: input.bankingInfo.accountHolderName,
        documentValue: bankHolderName,
        matchType: 'EXACT',
        confidence: Math.max(bankVsSubmittedSim, bankVsLegalSim),
        isAcceptable: true,
        notes: 'Bank account beneficiary exactly matches the verified business entity.',
      });
    } else if (isDbaBankMatch) {
      results.push({
        fieldComparison: 'Bank Account Holder vs Legal Corporation (Parent Entity)',
        submittedValue: input.bankingInfo.accountHolderName,
        documentValue: bankHolderName,
        matchType: 'DBA_RESOLVED',
        confidence: bankVsLegalSim,
        isAcceptable: true,
        notes: `Bank account is held under parent legal entity '${bankHolderName}', matching W-9 Box 1 for trade name '${input.vendorName}'.`,
      });
    } else {
      // Potential BEC / Account Takeover / Fraud
      results.push({
        fieldComparison: 'Bank Account Holder vs Verified Vendor Entity',
        submittedValue: input.bankingInfo.accountHolderName,
        documentValue: bankHolderName,
        matchType: 'MISMATCH',
        confidence: Math.max(bankVsSubmittedSim, bankVsLegalSim),
        isAcceptable: false,
        notes: `CRITICAL FRAUD ALERT: Bank account holder '${bankHolderName}' does NOT match submitted vendor '${input.vendorName}' or W-9 legal entity '${w9LegalName || 'N/A'}'. High probability of Business Email Compromise (BEC) or unauthorized diversion.`,
      });
    }
  }

  // 3. Reconcile Insurance (COI) Named Insured
  if (coiDoc && coiInsuredName) {
    const coiVsVendorSim = calculateSimilarity(input.vendorName, coiInsuredName);
    const coiVsLegalSim = w9LegalName ? calculateSimilarity(w9LegalName, coiInsuredName) : 0;
    const coiAcceptable = coiVsVendorSim >= 0.8 || coiVsLegalSim >= 0.8;

    results.push({
      fieldComparison: 'Certificate of Insurance Named Insured vs Vendor',
      submittedValue: input.vendorName,
      documentValue: coiInsuredName,
      matchType: coiAcceptable ? 'SEMANTIC_EQUIVALENT' : 'MISMATCH',
      confidence: Math.max(coiVsVendorSim, coiVsLegalSim),
      isAcceptable: coiAcceptable,
      notes: coiAcceptable
        ? `Named insured on policy (${coiInsuredName}) corresponds with vendor entity.`
        : `Policy insured '${coiInsuredName}' does not correspond with '${input.vendorName}'.`,
    });
  }

  return results;
}
