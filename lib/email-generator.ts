import { DecisionStatus, EntityMatchResult, RuleCheckResult, VendorSubmissionInput } from '@/types/vendor';

export interface VendorEmailDraft {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  body: string;
  actionItems: string[];
}

export function generateVendorCommunication(
  input: VendorSubmissionInput,
  status: DecisionStatus,
  failedRules: RuleCheckResult[],
  failedEntities: EntityMatchResult[]
): VendorEmailDraft | undefined {
  if (status === 'APPROVED') {
    return undefined;
  }

  const actionItems: string[] = [];

  for (const rule of failedRules) {
    if (rule.recommendedAction) {
      actionItems.push(rule.recommendedAction);
    }
  }

  for (const entity of failedEntities) {
    if (entity.fieldComparison.includes('Bank Account Holder')) {
      actionItems.push(
        `Submit a cancelled cheque or bank mandate letter where the account holder name matches '${input.vendorName}' (or your registered GST Legal Name), rather than an unrelated third party.`
      );
    } else if (entity.fieldComparison.includes('Vendor Name')) {
      actionItems.push(
        `Clarify the relationship between '${input.vendorName}' and the Legal Name printed on your GST Certificate (REG-06).`
      );
    }
  }

  const uniqueItems = Array.from(new Set(actionItems));
  const salutation = input.contactName ? `Dear ${input.contactName},` : `Dear ${input.vendorName} Finance Team,`;

  if (status === 'PENDING') {
    const subject = `Action Required: Vendor KYC & GST Clarification for ${input.vendorName} [Ref #${input.submissionId.slice(-6)}]`;
    const body = `${salutation}

Thank you for submitting your vendor onboarding documents to our procurement desk.

We have completed the initial automated KYC, PAN/GSTIN, and banking check on your submission. Before we can activate your vendor code for NEFT/RTGS payouts, please resolve the following item(s):

${uniqueItems.map((item, index) => `${index + 1}. ${item}`).join('\n\n')}

Next Steps:
Please upload the corrected documents through your vendor onboarding link:
https://procurement.zamp-demo.internal/vendor-portal/resubmit?id=${input.submissionId}

Once uploaded, our system will automatically re-verify your submission. Feel free to reply to this email if you need any clarification.

Warm regards,
Accounts Payable & Vendor Compliance Team`;

    return {
      recipientEmail: input.contactEmail,
      recipientName: input.contactName || input.vendorName,
      subject,
      body,
      actionItems: uniqueItems,
    };
  }

  if (status === 'REJECTED') {
    const subject = `Urgent: Vendor Onboarding Halted (Beneficiary / Compliance Mismatch) — ${input.vendorName} [Ref #${input.submissionId.slice(-6)}]`;
    const body = `${salutation}

During our automated compliance and anti-fraud screening for your vendor onboarding submission, our controls flagged critical discrepancies between your company profile and banking records:

${uniqueItems.map(item => `• ${item}`).join('\n\n')}

As per our Accounts Payable risk policy, we cannot activate bank payouts when the cancelled cheque beneficiary does not match the registered PAN/GST entity.

Next Steps:
If you represent ${input.vendorName} and wish to update your bank details, please coordinate directly with your procurement point of contact for secondary verification.

Regards,
AP Risk & Compliance Desk`;

    return {
      recipientEmail: input.contactEmail,
      recipientName: input.contactName || input.vendorName,
      subject,
      body,
      actionItems: uniqueItems,
    };
  }

  return undefined;
}
