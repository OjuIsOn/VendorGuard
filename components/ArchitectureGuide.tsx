'use client';

import React from 'react';
import {
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Scale,
  GitBranch,
} from 'lucide-react';

export const ArchitectureGuide: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Overview Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-9 w-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              System Architecture & Interview Defense Guide
            </h2>
            <p className="text-xs text-slate-400">
              Technical specifications, architectural trade-offs, and design rationale for Zamp AI Solutions Analyst debrief.
            </p>
          </div>
        </div>
      </div>

      {/* 1. Core Philosophy: Why Hybrid Architecture? */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
          <Layers className="h-4 w-4" />
          <span>1. Core Architectural Thesis: Perception vs Determinism</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h4 className="font-semibold text-rose-300 flex items-center gap-1.5">
              <span>Why Pure LLM Wrappers Fail in Enterprise AP</span>
            </h4>
            <p className="text-slate-400 leading-relaxed">
              In financial operations, an LLM alone cannot be trusted for compliance. Models hallucinate on tax ID formats, cannot guarantee Federal Reserve routing modulo checksums, and lack deterministic auditability. An auditor cannot accept "the model said the vendor is safe."
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h4 className="font-semibold text-emerald-300 flex items-center gap-1.5">
              <span>Why Our Tiered Hybrid Model Wins</span>
            </h4>
            <p className="text-slate-400 leading-relaxed">
              We separate concerns into a 4-tier pipeline:
              <br />• <strong>AI Perception:</strong> Extracts unstructured PDFs and images into strict JSON contracts.
              <br />• <strong>Deterministic Engine:</strong> Zero-hallucination math and regulatory syntax checks.
              <br />• <strong>Entity Reconciliation:</strong> Resolves DBA, parent-subsidiary, and banking identities.
              <br />• <strong>Autonomous Communication:</strong> Generates itemized, contextual recovery emails for humans.
            </p>
          </div>
        </div>
      </div>

      {/* 2. The 5 Pipeline Stages */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
          <GitBranch className="h-4 w-4" />
          <span>2. End-to-End Pipeline Breakdown</span>
        </div>

        <div className="space-y-3 text-xs">
          {[
            {
              stage: 'Stage 1: Ingestion & Multi-modal Extraction',
              focus: 'Document Schema Parsing',
              detail: 'Accepts raw PDF and image uploads (W-9, W-8BEN-E, Voided Check, ACORD 25 COI). Normalizes unstructured documents into strict TypeScript/Zod schemas.',
            },
            {
              stage: 'Stage 2: Deterministic Regulatory Engine',
              focus: 'Zero-Hallucination Rules',
              detail: 'Validates 9-digit ABA routing numbers using the Federal Reserve Modulo-10 checksum algorithm: (3(d1+d4+d7) + 7(d2+d5+d8) + (d3+d6+d9)) mod 10 == 0. Verifies IRS EIN campus prefixes and UK/EU VAT syntax.',
            },
            {
              stage: 'Stage 3: Cross-Entity Anti-Fraud Reconciliation',
              focus: 'Entity & Banking Resolution',
              detail: 'Compares submitted vendor name against W-9 Box 1 (Legal Entity), Box 2 (DBA Trade Name), and Bank Beneficiary. Flags Business Email Compromise (BEC) diversion attempts while honoring legitimate DBA structures.',
            },
            {
              stage: 'Stage 4: Weighted Risk Scoring & Policy Decision',
              focus: 'Explainable Decisioning',
              detail: 'Accumulates penalty weights into a transparent 0-100 risk score. Output is mapped into three clear operational states: APPROVED (Straight-through), PENDING (Action required), or REJECTED (High fraud risk).',
            },
            {
              stage: 'Stage 5: Autonomous ERP Sync & Vendor Communication',
              focus: 'Closing the Operational Loop',
              detail: 'For Approved vendors, generates an encrypted payload ready for NetSuite/SAP sync. For Pending/Rejected vendors, generates a polite, itemized clarification email with a secure portal re-upload link.',
            },
          ].map((item, idx) => (
            <div key={idx} className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200">{item.stage}</span>
                <span className="text-[10px] font-mono text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                  {item.focus}
                </span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. The Edge Cases Explained */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
          <Scale className="h-4 w-4" />
          <span>3. The 4 Non-Trivial Edge Cases Tested</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[10px] font-semibold text-rose-400 uppercase tracking-wider">
              Edge Case 1 · BEC Fraud Trap
            </span>
            <h5 className="font-semibold text-slate-200">Bank Account Beneficiary Mismatch</h5>
            <p className="text-[11px] text-slate-400">
              Vendor claims to be "Apex Cloud Technologies Inc", but the banking check routes to an affiliated entity "Apex Media & Holdings LLC" at an online neo-bank. The system immediately halts payment diversion.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider">
              Edge Case 2 · Subtle Data Structure
            </span>
            <h5 className="font-semibold text-slate-200">DBA Trade Name vs Legal Entity</h5>
            <p className="text-[11px] text-slate-400">
              Vendor submits as "BlueWave Logistics". System parses Box 1 of W-9 as parent "Oceanic Freight Systems LLC" and Box 2 as "BlueWave Logistics", approving the legitimate trade structure without human intervention.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">
              Edge Case 3 · Automated Recovery
            </span>
            <h5 className="font-semibold text-slate-200">Expired Insurance Policy (COI)</h5>
            <p className="text-[11px] text-slate-400">
              ACORD 25 certificate expired 6 weeks prior to onboarding date, and coverage is $1M rather than required $2M. Triggers automatic itemized vendor clarification email with renewal requirements.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider">
              Edge Case 4 · Cross-Border Tax
            </span>
            <h5 className="font-semibold text-slate-200">Foreign Supplier Domestic W-9 Error</h5>
            <p className="text-[11px] text-slate-400">
              UK supplier inadvertently submits a standard US Form W-9 with a VAT number. System flags foreign tax withholding requirement and requests Form W-8BEN-E before 30% IRS backup withholding applies.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Interviewer Defense Q&A */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
          <HelpCircle className="h-4 w-4" />
          <span>4. Interview Debrief Q&A Cheat Sheet</span>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
            <p className="font-semibold text-indigo-300">
              Q: "Why didn't you just ask an LLM in one prompt if this vendor is good?"
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              <strong>Your Answer:</strong> "Because in financial audits and accounts payable, non-deterministic reasoning is unacceptable. If an auditor asks why a $500,000 disbursement was blocked or permitted, 'the prompt thought it looked fine' doesn't meet SOX compliance. We use AI for perception and entity resolution, and deterministic code for tax formats, banking checksums, and date boundaries."
            </p>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
            <p className="font-semibold text-indigo-300">
              Q: "How does this scale to 500 vendors per month?"
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              <strong>Your Answer:</strong> "The pipeline is completely stateless and asynchronous. In production, 70-80% of clean vendors are auto-approved in under 2 seconds (Straight-Through Processing). Human AP analysts only review the flagged 20-30%, where all discrepancies and drafted emails are already prepared."
            </p>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
            <p className="font-semibold text-indigo-300">
              Q: "How did you ensure the system isn't hardcoded to test cases?"
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              <strong>Your Answer:</strong> "The backend API (`/api/process`) is completely blind. It receives raw JSON and document files, parses fields from scratch, evaluates all 7 deterministic rules, and runs entity reconciliation dynamically every time. The frontend scenario buttons simply pre-populate realistic form data for demo efficiency."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
