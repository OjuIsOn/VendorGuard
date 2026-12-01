import { NextRequest, NextResponse } from 'next/server';
import { executeOnboardingPipeline } from '@/lib/pipeline';
import { extractVendorSubmission } from '@/lib/llm-extractor';
import { recordRun } from '@/lib/history-store';
import { UploadedAttachment, VendorSubmissionInput } from '@/types/vendor';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { submission, rawText, attachment, scenarioTag } = body as {
      submission?: VendorSubmissionInput;
      rawText?: string;
      attachment?: UploadedAttachment;
      scenarioTag?: string;
    };

    // Path A: Unstructured text / PDF / image -> run AI Extraction first
    if (rawText || attachment) {
      const { submission: extracted, meta } = await extractVendorSubmission(
        rawText || '',
        attachment
      );
      const decision = await executeOnboardingPipeline(extracted, meta);
      recordRun(decision, scenarioTag || `AI Intake (${meta.mode})`);
      return NextResponse.json(decision);
    }

    // Path B: Structured form submission
    if (!submission || !submission.vendorName) {
      return NextResponse.json(
        { error: 'Invalid request: provide either rawText/attachment or a submission with vendorName.' },
        { status: 400 }
      );
    }

    const decision = await executeOnboardingPipeline(submission);
    recordRun(decision, scenarioTag);

    return NextResponse.json(decision);
  } catch (err: any) {
    console.error('Error in /api/process:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error while processing vendor onboarding' },
      { status: 500 }
    );
  }
}
