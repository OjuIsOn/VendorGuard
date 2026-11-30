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
    return undefined; // No follow-up email needed for instant approvals
  }

  const actionItems: string[] = [];

  // Extract action items from failed rules
  for (const rule of failedRules) {
    if (rule.recommendedAction) {
      actionItems.push(rule.recommendedAction);
    }
  }

  // Extract action items from failed entity matches
  for (const entity of failedEntities) {
    if (entity.fieldComparison.includes('Bank Account Holder')) {
      actionItems.push(
        `Provide a certified bank verification letter or voided check registered under the exact legal entity name (${input.vendorName}), rather than an affiliated or third-party entity.`
      );
    } else if (entity.fieldComparison.includes('Vendor Submission Name')) {
      actionItems.push(
        `Clarify the corporate relationship between '${input.vendorName}' and the legal entity identified on your W-9/W-8 documentation.`
      );
    }
  }

  // Remove duplicates
  const uniqueItems = Array.from(new Set(actionItems));

  const salutation = input.contactName ? `Dear ${input.contactName},` : `Dear ${input.vendorName} AP Team,`;

  if (status === 'PENDING') {
    const subject = `Action Required: Vendor Onboarding Clarification for ${input.vendorName} [Ref #${input.submissionId.slice(-6)}]`;
    const body = `${salutation}

Thank you for submitting your vendor onboarding package to our procurement portal. 

We have completed the initial automated compliance and regulatory review of your submission. To finalize your onboarding and activate your vendor profile for payments, we kindly require clarification or updated documentation on the following item(s):

${uniqueItems.map((item, index) => `${index + 1}. ${item}`).join('\n\n')}

How to resolve this:
Please access your secure onboarding portal using the link below and upload the requested items at your earliest convenience:
https://procurement.zamp-demo.internal/vendor-portal/resubmit?id=${input.submissionId}

Once these items are submitted, our system will automatically re-verify your file. If you have any questions or believe this is in error, please reply directly to this email.

Best regards,
Procurement & Compliance Operations Team
Automated Vendor Onboarding Desk`;

    return {
      recipientEmail: input.contactEmail,
      recipientName: input.contactName || input.vendorName,
      subject,
      body,
      actionItems: uniqueItems,
    };
  }

  if (status === 'REJECTED') {
    const subject = `Urgent: Notice of Vendor Onboarding Discrepancy — ${input.vendorName} [Ref #${input.submissionId.slice(-6)}]`;
    const body = `${salutation}

Thank you for your interest in partnering with us. 

During our automated verification and risk screening for your vendor onboarding submission, our security controls identified critical discrepancies between your submitted profile and the attached supporting records:

${uniqueItems.map((item, index) => `• ${item}`).join('\n\n')}

Due to financial compliance standards and accounts payable fraud-prevention policies, this profile cannot be approved in its current state. 

Next Steps:
If you represent ${input.vendorName} and wish to rectify these records, please contact your designated enterprise procurement representative directly to arrange secondary identity and banking authorization.

Best regards,
Enterprise Risk & AP Security Desk`;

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
