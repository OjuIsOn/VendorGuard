'use client';

import React from 'react';
import {
  Cpu,
  Layers,
  HelpCircle,
  Scale,
  GitBranch,
  AlertCircle,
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
              System Architecture, Scope & Interview Defense Guide
            </h2>
            <p className="text-xs text-slate-400">
              Built around Indian AP onboarding standards (PAN, GSTIN, IFSC, Cancelled Cheque) for Zamp AI Solutions Analyst debrief.
            </p>
          </div>
        </div>
      </div>

      {/* 1. Core Philosophy */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
          <Layers className="h-4 w-4" />
          <span>1. Core Design: Deterministic Compliance + Entity Reconciliation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h4 className="font-semibold text-rose-300">Why Pure LLM Wrappers Fail in AP</h4>
            <p className="text-slate-400 leading-relaxed">
              In financial operations, an LLM alone cannot be trusted for compliance. Models hallucinate on PAN/GSTIN structure, miss state code mismatches, and cannot give deterministic audit trails when an auditor asks why a payout was blocked or approved.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h4 className="font-semibold text-emerald-300">Why This Hybrid Pipeline Works</h4>
            <p className="text-slate-400 leading-relaxed">
              • <strong>Extraction Layer:</strong> Normalizes PAN, GST REG-06, and Cancelled Cheque fields.
              <br />• <strong>Deterministic Rules:</strong> Checks PAN 4th-char entity code, GSTIN state code + embedded PAN, and RBI IFSC format.
              <br />• <strong>Entity Reconciliation:</strong> Resolves GST Trade Name vs Legal Name vs Bank Beneficiary.
              <br />• <strong>Actionable Output:</strong> Generates ERP vendor master payload or itemized follow-up email.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Honest Scope: What It Does vs What It Doesn't */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-3">
        <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
          <AlertCircle className="h-4 w-4" />
          <span>2. Explicit Scope & Production Roadmap (Government Registry APIs)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
            <h5 className="font-semibold text-emerald-300">What This Prototype Verifies Live</h5>
            <p className="text-slate-400 leading-relaxed">
              • Document completeness (PAN, GST Certificate, Cancelled Cheque).
              <br />• Indian statutory syntax & internal math (PAN 4th-char constitution check, 15-digit GSTIN state code + embedded PAN match, 11-char IFSC with 5th char <code>0</code>).
              <br />• Cross-document consistency (Legal Name, Trade Name, Cheque Beneficiary).
              <br />• Automated status routing (APPROVED / PENDING / REJECTED) + email drafting.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
            <h5 className="font-semibold text-amber-300">What It Scopes Out (Next Production Layer)</h5>
            <p className="text-slate-400 leading-relaxed">
              • <strong>Live Government Portal Lookups (GSTN / Income Tax PAN / MCA CIN)</strong> and <strong>IMPS Penny-Drop</strong> bank verification are intentionally left as the next integration layer.
              <br />• <strong>Why:</strong> Live Indian KYC APIs (Karza, Signzy, Setu, Sandbox) require paid corporate KYC credentials, and synthetic demo vendors do not exist in live government records.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Edge Cases */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
          <Scale className="h-4 w-4" />
          <span>3. The 4 Non-Trivial Indian Edge Cases</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[10px] font-semibold text-rose-400 uppercase tracking-wider">
              Edge Case 1 · Payment Diversion
            </span>
            <h5 className="font-semibold text-slate-200">Cancelled Cheque Beneficiary Mismatch</h5>
            <p className="text-[11px] text-slate-400">
              Vendor submits valid PAN/GST for &quot;Vayu Cloud Technologies Pvt Ltd&quot;, but attaches a Savings account cheque in the name of &quot;Rahul Enterprises&quot;. System immediately halts onboarding (REJECTED).
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider">
              Edge Case 2 · GST Data Hierarchy
            </span>
            <h5 className="font-semibold text-slate-200">Trade Name vs Legal Name</h5>
            <p className="text-[11px] text-slate-400">
              Vendor applies as brand name &quot;SwiftHaul Logistics&quot;, while PAN and Cheque are under parent &quot;Kaveri Freight Systems Private Limited&quot;. System resolves the GST REG-06 Trade Name without a false rejection.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">
              Edge Case 3 · Geographic / KYC Gap
            </span>
            <h5 className="font-semibold text-slate-200">GST State Code Mismatch & Missing Cheque</h5>
            <p className="text-[11px] text-slate-400">
              Vendor declares Telangana (36) but submits a Maharashtra GSTIN (27) and misses the Cancelled Cheque. Marked PENDING with an itemized vendor clarification email.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider">
              Edge Case 4 · Constitution Mismatch
            </span>
            <h5 className="font-semibold text-slate-200">Personal PAN for Pvt Ltd & Suspended GST</h5>
            <p className="text-[11px] text-slate-400">
              Company claims Private Limited but submits a founder&apos;s individual PAN (4th character &apos;P&apos; instead of &apos;C&apos;) and a Suspended GST certificate.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Interview Q&A */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
          <HelpCircle className="h-4 w-4" />
          <span>4. Interview Debrief Q&A Cheat Sheet</span>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
            <p className="font-semibold text-indigo-300">
              Q: &quot;Does this verify against live government records like GSTN or MCA?&quot;
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              <strong>Your Answer:</strong> &quot;Not in this prototype—and that was a deliberate scoping choice. Live GSTN, Income Tax PAN, and IMPS Penny-Drop APIs require paid KYC aggregator credentials (like Karza or Signzy), and synthetic test vendors don&apos;t exist in real govt portals. So this build proves the full decision, syntax, cross-document reconciliation, and exception-handling workflow locally, with a clean stage boundary where a live KYC API adapter plugs in.&quot;
            </p>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
            <p className="font-semibold text-indigo-300">
              Q: &quot;How did you make sure the backend isn&apos;t hardcoded to your 5 presets?&quot;
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              <strong>Your Answer:</strong> &quot;The `/api/process` endpoint has zero knowledge of scenario names. If you edit any PAN letter, change the GSTIN state digits, or change the cheque beneficiary name in the form, the rules engine recalculates everything from scratch dynamically.&quot;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
