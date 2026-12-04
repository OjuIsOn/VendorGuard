'use client';

import React, { useState } from 'react';
import {
  SAMPLE_SCENARIOS,
  SampleScenario,
} from '@/lib/sample-data';
import {
  OnboardingDecision,
  UploadedAttachment,
  VendorSubmissionInput,
} from '@/types/vendor';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileText,
  Building2,
  Landmark,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  Send,
  Copy,
  Check,
  FileCheck2,
  ExternalLink,
  ChevronRight,
  Clock,
  Sparkles,
  Upload,
  Cpu,
} from 'lucide-react';

const SAMPLE_UNSTRUCTURED_EMAILS = {
  clean: `Hi AP Team,

Please onboard our vendor SwiftHaul Logistics (we operate under the trade name SwiftHaul Logistics, legal entity on GST REG-06 is Kaveri Freight Systems Private Limited).
Constitution: Private Limited
State: Haryana
PAN: AABCK8391R
GSTIN: 06AABCK8391R1Z2 (Status: Active)
Contact: Ananya Verma (finance@swifthaul.in)

Attached PAN Card, GST Certificate, and Cancelled Cheque for State Bank of India:
Account Holder: Kaveri Freight Systems Private Limited
Account Type: Current
IFSC: SBIN0000691
Account No: 38910294810`,
  fraud: `Hello Procurement,

Urgent onboarding request for Vayu Cloud Technologies Pvt Ltd (Maharashtra, Private Limited).
PAN: AAACV7192D
GSTIN: 27AAACV7192D1Z8 (Active)
Email: billing@vayucloud.co.in

Please disburse payments to our new ICICI Savings account as per attached cheque:
Cheque Beneficiary Name: Rahul Enterprises
IFSC: ICIC0000391
Account Number: 039101504829`,
};

export const LiveRunner: React.FC = () => {
  const [inputMode, setInputMode] = useState<'form' | 'ai_intake'>('form');
  const [selectedScenario, setSelectedScenario] = useState<SampleScenario>(SAMPLE_SCENARIOS[0]);
  const [submission, setSubmission] = useState<VendorSubmissionInput>(SAMPLE_SCENARIOS[0].payload);
  const [rawText, setRawText] = useState<string>(SAMPLE_UNSTRUCTURED_EMAILS.clean);
  const [attachment, setAttachment] = useState<UploadedAttachment | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(-1);
  const [decision, setDecision] = useState<OnboardingDecision | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'entity' | 'rules' | 'action'>('entity');
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  // Switch scenario preset
  const handleSelectScenario = (scenario: SampleScenario) => {
    setInputMode('form');
    setSelectedScenario(scenario);
    setSubmission(JSON.parse(JSON.stringify(scenario.payload)));
    setDecision(null);
    setErrorMsg(null);
    setActiveStageIndex(-1);
  };

  // Handle PDF/Image/Text upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);

    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Attached file exceeds 4 MB limit for serverless processing. Please upload a smaller PDF/image.');
      return;
    }

    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = () => {
        setRawText(String(reader.result || ''));
        setAttachment(null);
      };
      reader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      const base64Data = resultStr.includes(',') ? resultStr.split(',')[1] : resultStr;
      setAttachment({
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        base64Data,
      });
    };
    reader.readAsDataURL(file);
  };

  // Run the blind processing pipeline
  const handleExecutePipeline = async () => {
    setIsRunning(true);
    setDecision(null);
    setErrorMsg(null);
    setActiveStageIndex(0); // Spin on Stage 1 while backend extracts & processes

    try {
      const payload =
        inputMode === 'ai_intake'
          ? {
              rawText,
              attachment: attachment || undefined,
              scenarioTag: attachment ? `AI Doc (${attachment.fileName})` : 'AI Raw Text Intake',
            }
          : {
              submission,
              scenarioTag: selectedScenario.tag,
            };

      const res = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server returned HTTP ${res.status}`);
      }

      const result: OnboardingDecision = data;
      // Step through Stages 2-5 visually after backend completes
      for (let i = 1; i < 5; i++) {
        setActiveStageIndex(i);
        await new Promise(r => setTimeout(r, 130));
      }
      setDecision(result);
    } catch (err: any) {
      console.error(err);
      setActiveStageIndex(-1);
      setErrorMsg(err?.message || 'Failed to process vendor submission.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyEmail = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Scenario Selector */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <span>Select Sample Submission Profile</span>
            </h2>
            <p className="text-xs text-slate-400">
              Loads synthetic submission data & documents into the form. The backend pipeline executes blind.
            </p>
          </div>
          <div className="text-[11px] font-mono text-slate-400 bg-slate-950/80 px-2.5 py-1 rounded-md border border-slate-800">
            Selected: <span className="text-indigo-300 font-semibold">{selectedScenario.name}</span>
          </div>
        </div>

        {/* Preset Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {SAMPLE_SCENARIOS.map(sc => {
            const isSelected = selectedScenario.id === sc.id;
            return (
              <button
                key={sc.id}
                onClick={() => handleSelectScenario(sc)}
                className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-800 border-indigo-500 shadow-md ring-1 ring-indigo-500/50'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${sc.badgeColor}`}>
                      {sc.expectedOutcome}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {sc.payload.submissionId}
                    </span>
                  </div>
                  <h4 className="text-xs font-medium text-slate-200 line-clamp-1">{sc.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {sc.description}
                  </p>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-indigo-400 font-medium">
                  <span>{sc.tag}</span>
                  <ChevronRight className="h-3 w-3" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Form Input (Left) & Pipeline Output (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Submission Input Details */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-indigo-400" />
                <h3 className="text-sm font-semibold text-slate-200">Vendor Submission Input</h3>
              </div>
              {/* Input Mode Toggle */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px]">
                <button
                  onClick={() => setInputMode('form')}
                  className={`px-2.5 py-1 rounded-md font-medium transition ${
                    inputMode === 'form'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Structured Form
                </button>
                <button
                  onClick={() => setInputMode('ai_intake')}
                  className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition ${
                    inputMode === 'ai_intake'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Cpu className="h-3 w-3" />
                  <span>AI Text / PDF</span>
                </button>
              </div>
            </div>

            {inputMode === 'ai_intake' ? (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    Paste messy vendor email/text or upload a PAN/GST/Cheque PDF:
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setRawText(SAMPLE_UNSTRUCTURED_EMAILS.clean)}
                    className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition"
                  >
                    Load Messy Trade-Name Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setRawText(SAMPLE_UNSTRUCTURED_EMAILS.fraud)}
                    className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-700 transition"
                  >
                    Load Messy Fraud Email
                  </button>
                </div>

                <textarea
                  rows={11}
                  value={rawText}
                  onChange={e => setRawText(e.target.value)}
                  placeholder="Paste unstructured vendor onboarding email, PAN/GST details, and bank info..."
                  className="w-full text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-indigo-500 leading-relaxed"
                />

                {/* Optional File Upload */}
                <label className="flex items-center justify-between p-3 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 hover:border-indigo-500/60 cursor-pointer transition">
                  <div className="flex items-center gap-2.5 text-xs text-slate-300 truncate">
                    <Upload className="h-4 w-4 text-indigo-400 flex-shrink-0" />
                    <span className="truncate">
                      {attachment ? `Attached: ${attachment.fileName}` : 'Attach PDF / Image / TXT (Optional)'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-800">
                    Browse
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                {attachment && (
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="text-[11px] text-rose-400 hover:underline"
                  >
                    Remove attached file
                  </button>
                )}
              </div>
            ) : (
            <>
            {/* Company Info */}
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Vendor Name
                </label>
                <input
                  type="text"
                  value={submission.vendorName}
                  onChange={e => setSubmission({ ...submission, vendorName: e.target.value })}
                  className="mt-1 w-full text-xs font-medium bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    PAN Number
                  </label>
                  <input
                    type="text"
                    value={submission.panNumber}
                    onChange={e => setSubmission({ ...submission, panNumber: e.target.value })}
                    className="mt-1 w-full text-xs font-mono uppercase bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    GSTIN (15-Digit)
                  </label>
                  <input
                    type="text"
                    value={submission.gstin}
                    onChange={e => setSubmission({ ...submission, gstin: e.target.value })}
                    className="mt-1 w-full text-xs font-mono uppercase bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    Entity Constitution
                  </label>
                  <select
                    value={submission.entityType}
                    onChange={e =>
                      setSubmission({
                        ...submission,
                        entityType: e.target.value as VendorSubmissionInput['entityType'],
                      })
                    }
                    className="mt-1 w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Private Limited">Private Limited</option>
                    <option value="Public Limited">Public Limited</option>
                    <option value="LLP">LLP</option>
                    <option value="Partnership">Partnership</option>
                    <option value="Proprietorship">Proprietorship</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    Registered State
                  </label>
                  <input
                    type="text"
                    value={submission.state}
                    onChange={e => setSubmission({ ...submission, state: e.target.value })}
                    className="mt-1 w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={submission.contactEmail}
                  onChange={e => setSubmission({ ...submission, contactEmail: e.target.value })}
                  className="mt-1 w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Banking Details */}
            <div className="pt-3 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <div className="flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-emerald-400" />
                  <span>NEFT / RTGS Bank Details</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  {submission.bankingInfo.accountType} A/C
                </span>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Bank Account Beneficiary / Holder Name
                </label>
                <input
                  type="text"
                  value={submission.bankingInfo.accountHolderName}
                  onChange={e =>
                    setSubmission({
                      ...submission,
                      bankingInfo: { ...submission.bankingInfo, accountHolderName: e.target.value },
                    })
                  }
                  className="mt-1 w-full text-xs font-medium bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    IFSC Code
                  </label>
                  <input
                    type="text"
                    value={submission.bankingInfo.ifscCode}
                    onChange={e =>
                      setSubmission({
                        ...submission,
                        bankingInfo: { ...submission.bankingInfo, ifscCode: e.target.value },
                      })
                    }
                    className="mt-1 w-full text-xs font-mono uppercase bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={submission.bankingInfo.accountNumber}
                    onChange={e =>
                      setSubmission({
                        ...submission,
                        bankingInfo: { ...submission.bankingInfo, accountNumber: e.target.value },
                      })
                    }
                    className="mt-1 w-full text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Attached Documents */}
            <div className="pt-3 border-t border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-400" />
                  <span>Attached Supporting Documents ({submission.documents.length})</span>
                </div>
                <span className="text-[10px] text-slate-400">PDF Multi-modal</span>
              </div>

              <div className="space-y-1.5">
                {submission.documents.map(doc => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-lg text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCheck2 className="h-4 w-4 text-indigo-400 flex-shrink-0" />
                      <div className="truncate">
                        <p className="font-medium text-slate-300 truncate">{doc.fileName}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-mono">{doc.type} · {doc.fileSize}</p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      Extracted
                    </span>
                  </div>
                ))}
              </div>
            </div>
            </>
            )}

            {/* Submit Action Button */}
            <div className="pt-2">
              <button
                onClick={handleExecutePipeline}
                disabled={isRunning}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-white" />
                    <span>Executing Verification Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-indigo-200" />
                    <span>Run Verification Pipeline</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Execution Stages & Detailed Findings */}
        <div className="lg:col-span-7 space-y-4">
          {/* Visual Execution Stepper */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
              <span>Live Execution Pipeline</span>
              {decision && (
                <div className="flex items-center gap-2">
                  {decision.extractionMeta && (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      Stage 1: {decision.extractionMeta.mode}
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-indigo-400">
                    {decision.stages.reduce((acc, s) => acc + (s.durationMs || 0), 0)}ms
                  </span>
                </div>
              )}
            </h3>

            <div className="space-y-2">
              {[
                { name: '1. Ingestion & AI Schema Extraction', desc: 'Extracts PAN, GST REG-06, and Cancelled Cheque fields via LLM/schema' },
                { name: '2. Deterministic Indian Statutory Checks', desc: 'PAN 4th-char entity code, GSTIN state/PAN match, RBI IFSC' },
                { name: '3. Cross-Entity Reconciliation', desc: 'Resolves Legal Name vs Trade Name vs Cheque Holder' },
                { name: '4. Weighted Risk Scoring', desc: 'Calculates 0-100 risk score and status tier' },
                { name: '5. Action & Communication Dispatch', desc: 'Generates ERP master sync or vendor email' },
              ].map((stage, idx) => {
                const isCompleted = decision !== null || idx < activeStageIndex;
                const isCurrent = isRunning && idx === activeStageIndex;
                const liveDetail = decision?.stages?.[idx]?.details;
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                      isCurrent
                        ? 'bg-indigo-950/40 border-indigo-500/80 ring-1 ring-indigo-500/50'
                        : isCompleted
                        ? 'bg-slate-950/50 border-slate-800/80'
                        : 'bg-slate-950/20 border-slate-900 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                          isCompleted
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : isCurrent
                            ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 animate-pulse'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                      </div>
                      <div>
                        <p className={`text-xs font-medium ${isCompleted || isCurrent ? 'text-slate-200' : 'text-slate-500'}`}>
                          {stage.name}
                        </p>
                        <p className="text-[11px] text-slate-400">{liveDetail || stage.desc}</p>
                      </div>
                    </div>
                    <div>
                      {isCurrent && (
                        <RefreshCw className="h-4 w-4 text-indigo-400 animate-spin" />
                      )}
                      {isCompleted && (
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          Complete
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-4 rounded-2xl border border-rose-500/40 bg-rose-950/30 text-rose-200 text-xs flex items-start gap-2.5">
              <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Pipeline Execution Failed</p>
                <p className="text-rose-300/90 mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Decision Summary Card */}
          {decision ? (
            <div className="space-y-4">
              {decision.extractedSubmission && (
                <div className="p-4 rounded-2xl border border-indigo-500/30 bg-indigo-950/20 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-indigo-300 flex items-center gap-1.5">
                      <Cpu className="h-3.5 w-3.5" />
                      <span>Stage 1 AI Extracted Profile ({decision.extractionMeta?.mode})</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {decision.extractionMeta?.latencyMs}ms
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px] text-slate-300">
                    <div>PAN: <span className="text-white">{decision.extractedSubmission.panNumber || '—'}</span></div>
                    <div>GSTIN: <span className="text-white">{decision.extractedSubmission.gstin || '—'}</span></div>
                    <div>State: <span className="text-white">{decision.extractedSubmission.state || '—'}</span></div>
                    <div>IFSC: <span className="text-white">{decision.extractedSubmission.bankingInfo.ifscCode || '—'}</span></div>
                    <div>A/C Holder: <span className="text-white">{decision.extractedSubmission.bankingInfo.accountHolderName || '—'}</span></div>
                    <div>Docs: <span className="text-white">{decision.extractedSubmission.documents.map(d => d.type).join(', ') || 'none'}</span></div>
                  </div>
                </div>
              )}
              <div
                className={`p-5 rounded-2xl border shadow-xl ${
                  decision.status === 'APPROVED'
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                    : decision.status === 'PENDING'
                    ? 'bg-amber-950/20 border-amber-500/30 text-amber-200'
                    : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    {decision.status === 'APPROVED' && (
                      <div className="h-10 w-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                        <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                      </div>
                    )}
                    {decision.status === 'PENDING' && (
                      <div className="h-10 w-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                        <AlertTriangle className="h-6 w-6 text-amber-400" />
                      </div>
                    )}
                    {decision.status === 'REJECTED' && (
                      <div className="h-10 w-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
                        <ShieldAlert className="h-6 w-6 text-rose-400" />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold tracking-tight">
                          {decision.status === 'APPROVED' && 'APPROVED FOR ONBOARDING'}
                          {decision.status === 'PENDING' && 'PENDING VENDOR ACTION'}
                          {decision.status === 'REJECTED' && 'REJECTED · HIGH FRAUD RISK'}
                        </span>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-900/60 border border-white/10">
                          {decision.runId}
                        </span>
                      </div>
                      <p className="text-xs opacity-90 mt-0.5 font-medium">
                        {decision.summaryHeadline}
                      </p>
                    </div>
                  </div>

                  {/* Risk Score Pill */}
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-mono tracking-wider opacity-80">
                      Calculated Risk
                    </div>
                    <div className="text-lg font-extrabold font-mono">
                      {decision.riskScore}
                      <span className="text-xs font-normal opacity-70"> / 100</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs mt-3 leading-relaxed text-slate-300">
                  {decision.summaryExplanation}
                </p>
              </div>

              {/* Tabbed Detailed Findings */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                  <button
                    onClick={() => setActiveTab('entity')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      activeTab === 'entity'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Entity Reconciliation ({decision.entityMatches.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('rules')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      activeTab === 'rules'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Compliance Rules ({decision.ruleChecks.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('action')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      activeTab === 'action'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {decision.status === 'APPROVED' ? 'ERP Master Payload' : 'Automated Vendor Notice'}
                  </button>
                </div>

                {/* Tab 1: Entity Reconciliation Table */}
                {activeTab === 'entity' && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-400">
                      Cross-references submitted company name against PAN Card, GST Certificate (REG-06), and Cancelled Cheque beneficiary.
                    </p>
                    <div className="space-y-2">
                      {decision.entityMatches.map((m, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                            m.isAcceptable
                              ? m.matchType === 'TRADE_NAME_RESOLVED'
                                ? 'bg-blue-950/20 border-blue-500/30'
                                : 'bg-slate-950/70 border-slate-800'
                              : 'bg-rose-950/20 border-rose-500/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-200">{m.fieldComparison}</span>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                m.isAcceptable
                                  ? m.matchType === 'TRADE_NAME_RESOLVED'
                                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              }`}
                            >
                              {m.matchType} ({Math.round(m.confidence * 100)}%)
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400 pt-1">
                            <div>
                              Submitted: <span className="text-slate-200">{m.submittedValue}</span>
                            </div>
                            <div>
                              Document: <span className="text-slate-200">{m.documentValue}</span>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-300 pt-1 border-t border-white/5">
                            {m.notes}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 2: Compliance Rules */}
                {activeTab === 'rules' && (
                  <div className="space-y-2.5">
                    {decision.ruleChecks.map(r => (
                      <div
                        key={r.ruleId}
                        className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                          r.passed
                            ? 'bg-slate-950/60 border-slate-800'
                            : r.severity === 'CRITICAL'
                            ? 'bg-rose-950/20 border-rose-500/40'
                            : 'bg-amber-950/20 border-amber-500/40'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                              {r.ruleId}
                            </span>
                            <span className="font-semibold text-slate-200">{r.name}</span>
                            <span
                              className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                r.severity === 'CRITICAL'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : r.severity === 'WARNING'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {r.severity}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">{r.description}</p>
                          <p className="text-[11px] text-slate-300 font-mono pt-1">
                            Evidence: {r.evidence}
                          </p>
                          {r.recommendedAction && (
                            <p className="text-[11px] text-amber-400/90 pt-1">
                              Action Required: {r.recommendedAction}
                            </p>
                          )}
                        </div>
                        <div className="flex-shrink-0">
                          {r.passed ? (
                            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                              PASSED
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                              FLAGGED (-{r.scoreImpact})
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 3: Action / ERP Sync / Vendor Email */}
                {activeTab === 'action' && (
                  <div>
                    {decision.status === 'APPROVED' && decision.erpSyncPayload ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-emerald-400 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>ERP Vendor Master Synchronized (NetSuite/SAP)</span>
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            ID: {decision.erpSyncPayload.vendorMasterId}
                          </span>
                        </div>
                        <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto">
                          {JSON.stringify(decision.erpSyncPayload, null, 2)}
                        </pre>
                      </div>
                    ) : decision.vendorFollowUpEmail ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                            <Send className="h-4 w-4 text-indigo-400" />
                            <span>Automated Vendor Clarification Notice</span>
                          </div>
                          <button
                            onClick={() => handleCopyEmail(decision.vendorFollowUpEmail!.body)}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
                          >
                            {copiedEmail ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                            <span>{copiedEmail ? 'Copied' : 'Copy Email'}</span>
                          </button>
                        </div>

                        <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-xs">
                          <div className="text-[11px] text-slate-400">
                            To: <span className="text-slate-200">{decision.vendorFollowUpEmail.recipientEmail}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 pb-2 border-b border-slate-800">
                            Subject: <span className="text-slate-200 font-medium">{decision.vendorFollowUpEmail.subject}</span>
                          </div>
                          <div className="whitespace-pre-wrap text-slate-300 font-sans leading-relaxed text-xs">
                            {decision.vendorFollowUpEmail.body}
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-8 text-center space-y-3">
              <Clock className="h-8 w-8 text-slate-600 mx-auto" />
              <h4 className="text-sm font-medium text-slate-300">Ready to Execute</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Click "Run Verification Pipeline" on the left to execute the blind verification pipeline across all 5 stages.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
