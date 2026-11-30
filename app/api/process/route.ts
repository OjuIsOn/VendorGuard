import { NextRequest, NextResponse } from 'next/server';
import { executeOnboardingPipeline } from '@/lib/pipeline';
import { recordRun } from '@/lib/history-store';
import { VendorSubmissionInput } from '@/types/vendor';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { submission, scenarioTag } = body as {
      submission: VendorSubmissionInput;
      scenarioTag?: string;
    };

    if (!submission || !submission.vendorName) {
      return NextResponse.json(
        { error: 'Invalid submission: vendorName is required.' },
        { status: 400 }
      );
    }

    // Execute the complete compliance & anti-fraud onboarding pipeline
    const decision = await executeOnboardingPipeline(submission);

    // Record the run in audit history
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
