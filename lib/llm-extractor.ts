import {
  ExtractionMetadata,
  IndianEntityType,
  UploadedAttachment,
  VendorDocument,
  VendorSubmissionInput,
} from '@/types/vendor';

const EXTRACTION_SYSTEM_PROMPT = `You are an Indian Accounts Payable & KYC document extraction engine.
Extract vendor onboarding details from the provided unstructured email/text and/or attached documents (PAN card, GST REG-06 certificate, Cancelled Cheque).

Return ONLY valid JSON matching this exact shape:
{
  "vendorName": "string (company name submitted)",
  "tradeName": "string or empty",
  "entityType": "Private Limited" | "LLP" | "Partnership" | "Proprietorship" | "Public Limited",
  "panNumber": "string (10-char PAN uppercase)",
  "gstin": "string (15-char GSTIN uppercase)",
  "state": "string (Indian state name, e.g. Karnataka, Maharashtra, Telangana)",
  "contactEmail": "string",
  "contactName": "string",
  "bankingInfo": {
    "bankName": "string",
    "accountHolderName": "string (name printed on cancelled cheque)",
    "ifscCode": "string (11-char IFSC uppercase)",
    "accountNumber": "string",
    "accountType": "Current" | "Savings"
  },
  "extractedDocs": {
    "hasPanCard": boolean,
    "nameOnPan": "string",
    "hasGstCertificate": boolean,
    "gstLegalName": "string",
    "gstTradeName": "string",
    "gstRegistrationStatus": "Active" | "Suspended" | "Cancelled",
    "hasCancelledCheque": boolean,
    "chequeAccountHolderName": "string"
  }
}

Rules:
- Preserve discrepancies faithfully! If the cheque holder name differs from the vendor name, or GST status is Suspended, or a document is missing, reflect that accurately—never "fix" mismatches.
- Use empty string "" or false if a field or document is missing.`;

function buildSubmissionFromExtracted(raw: any): VendorSubmissionInput {
  const docs: VendorDocument[] = [];
  const d = raw.extractedDocs || {};
  const now = new Date().toISOString();

  if (d.hasPanCard) {
    docs.push({
      id: 'doc-pan-ai',
      type: 'pan_card',
      fileName: 'Extracted_PAN_Document',
      fileSize: 'AI Parsed',
      uploadedAt: now,
      extractedFields: {
        panNumber: raw.panNumber || '',
        nameOnPan: d.nameOnPan || raw.vendorName || '',
      },
    });
  }

  if (d.hasGstCertificate) {
    docs.push({
      id: 'doc-gst-ai',
      type: 'gst_certificate',
      fileName: 'Extracted_GST_REG06',
      fileSize: 'AI Parsed',
      uploadedAt: now,
      extractedFields: {
        gstin: raw.gstin || '',
        legalName: d.gstLegalName || raw.vendorName || '',
        tradeName: d.gstTradeName || raw.tradeName || '',
        registrationStatus: d.gstRegistrationStatus || 'Active',
      },
    });
  }

  if (d.hasCancelledCheque) {
    docs.push({
      id: 'doc-chq-ai',
      type: 'cancelled_cheque',
      fileName: 'Extracted_Cancelled_Cheque',
      fileSize: 'AI Parsed',
      uploadedAt: now,
      extractedFields: {
        accountHolderName: d.chequeAccountHolderName || raw.bankingInfo?.accountHolderName || '',
        ifscCode: raw.bankingInfo?.ifscCode || '',
        accountNumber: raw.bankingInfo?.accountNumber || '',
      },
    });
  }

  const validTypes: IndianEntityType[] = [
    'Private Limited',
    'LLP',
    'Partnership',
    'Proprietorship',
    'Public Limited',
  ];
  const entityType: IndianEntityType = validTypes.includes(raw.entityType)
    ? raw.entityType
    : 'Private Limited';

  return {
    submissionId: `SUB-AI-${Date.now().toString().slice(-6)}`,
    vendorName: raw.vendorName || 'Unknown Vendor',
    tradeName: raw.tradeName || undefined,
    entityType,
    panNumber: (raw.panNumber || '').toUpperCase(),
    gstin: (raw.gstin || '').toUpperCase(),
    state: raw.state || 'Karnataka',
    country: 'India',
    contactEmail: raw.contactEmail || 'accounts@vendor.in',
    contactName: raw.contactName || 'Finance Team',
    bankingInfo: {
      bankName: raw.bankingInfo?.bankName || 'Unknown Bank',
      accountHolderName:
        raw.bankingInfo?.accountHolderName || d.chequeAccountHolderName || '',
      ifscCode: (raw.bankingInfo?.ifscCode || '').toUpperCase(),
      accountNumber: raw.bankingInfo?.accountNumber || '',
      accountType: raw.bankingInfo?.accountType === 'Savings' ? 'Savings' : 'Current',
    },
    documents: docs,
  };
}

function safeJsonParse(text: string): any {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Calls Google Gemini REST API (supports raw text + PDF/image inlineData).
 * Automatically falls back across common free-tier Flash models on 404/429.
 */
async function extractWithGemini(
  rawText: string,
  attachment?: UploadedAttachment
): Promise<{ parsed: any; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY!.trim();
  const candidates = Array.from(
    new Set(
      [
        process.env.GEMINI_MODEL,
        'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-2.0-flash-lite',
        'gemini-1.5-flash',
      ].filter(Boolean) as string[]
    )
  );

  const parts: any[] = [
    { text: `${EXTRACTION_SYSTEM_PROMPT}\n\n--- VENDOR SUBMISSION INPUT ---\n${rawText || '(See attached document)'}` },
  ];

  if (attachment?.base64Data) {
    parts.push({
      inlineData: {
        mimeType: attachment.mimeType || 'application/pdf',
        data: attachment.base64Data,
      },
    });
  }

  let lastError = 'Unknown Gemini error';

  for (const model of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      lastError = `${model} HTTP ${res.status}: ${errText.slice(0, 180)}`;
      // Retry next model if not found or rate limited; fail fast on bad API key (400/401/403)
      if (res.status === 404 || res.status === 429 || res.status >= 500) {
        continue;
      }
      throw new Error(lastError);
    }

    const data = await res.json();
    const textContent = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textContent) {
      lastError = `${model}: Empty response from Gemini`;
      continue;
    }

    return { parsed: safeJsonParse(textContent), model };
  }

  throw new Error(lastError);
}

/**
 * Calls OpenAI Chat Completions REST API.
 */
async function extractWithOpenAI(rawText: string): Promise<{ parsed: any; model: string }> {
  const apiKey = process.env.OPENAI_API_KEY!;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: EXTRACTION_SYSTEM_PROMPT },
        { role: 'user', content: rawText },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const textContent = data?.choices?.[0]?.message?.content;
  if (!textContent) {
    throw new Error('Empty response from OpenAI API');
  }

  return { parsed: JSON.parse(textContent), model };
}

/**
 * Lightweight local regex fallback so unstructured intake never crashes if no API key is configured.
 */
function extractWithLocalFallback(rawText: string): any {
  const panMatch = rawText.match(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/i);
  const gstMatch = rawText.match(/\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/i);
  const ifscMatch = rawText.match(/\b[A-Z]{4}0[A-Z0-9]{6}\b/i);
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const acctMatch = rawText.match(/account\s*(?:no|number|#)?\s*[:\-]?\s*(\d{9,18})/i);

  const vendorMatch = rawText.match(/(?:vendor|company|business)\s*(?:name)?\s*[:\-]\s*([^\n,]+)/i);
  const legalMatch = rawText.match(/legal\s*name\s*[:\-]\s*([^\n,]+)/i);
  const tradeMatch = rawText.match(/trade\s*name\s*[:\-]\s*([^\n,]+)/i);
  const beneficiaryMatch = rawText.match(/(?:cheque|beneficiary|account\s*holder)\s*(?:name)?\s*[:\-]\s*([^\n,]+)/i);
  const stateMatch = rawText.match(/state\s*[:\-]\s*([a-zA-Z\s]+?)(?:\n|,|$)/i);

  const isSavings = /\bsavings\b/i.test(rawText);
  const isSuspended = /\bsuspended\b/i.test(rawText);
  const missingCheque = /missing\s*(?:cancelled\s*)?cheque|no\s*cheque/i.test(rawText);

  const vendorName = (vendorMatch?.[1] || legalMatch?.[1] || 'Extracted Vendor Pvt Ltd').trim();
  const legalName = (legalMatch?.[1] || vendorName).trim();
  const chequeHolder = (beneficiaryMatch?.[1] || legalName).trim();

  return {
    vendorName,
    tradeName: tradeMatch?.[1]?.trim() || '',
    entityType: /\bllp\b/i.test(rawText)
      ? 'LLP'
      : /\bproprietor/i.test(rawText)
      ? 'Proprietorship'
      : 'Private Limited',
    panNumber: panMatch?.[0] || '',
    gstin: gstMatch?.[0] || '',
    state: stateMatch?.[1]?.trim() || 'Karnataka',
    contactEmail: emailMatch?.[0] || 'accounts@vendor.in',
    contactName: 'Vendor Contact',
    bankingInfo: {
      bankName: 'Bank Account',
      accountHolderName: chequeHolder,
      ifscCode: ifscMatch?.[0] || '',
      accountNumber: acctMatch?.[1] || '50200048192014',
      accountType: isSavings ? 'Savings' : 'Current',
    },
    extractedDocs: {
      hasPanCard: Boolean(panMatch) || /\bpan\b/i.test(rawText),
      nameOnPan: legalName,
      hasGstCertificate: Boolean(gstMatch) || /\bgst/i.test(rawText),
      gstLegalName: legalName,
      gstTradeName: tradeMatch?.[1]?.trim() || '',
      gstRegistrationStatus: isSuspended ? 'Suspended' : 'Active',
      hasCancelledCheque: !missingCheque && (Boolean(ifscMatch) || /cheque/i.test(rawText)),
      chequeAccountHolderName: chequeHolder,
    },
  };
}

/**
 * Extracts structured VendorSubmissionInput from raw unstructured text and/or attached PDF/image.
 */
export async function extractVendorSubmission(
  rawText: string,
  attachment?: UploadedAttachment
): Promise<{ submission: VendorSubmissionInput; meta: ExtractionMetadata }> {
  const start = Date.now();
  let failureReason = '';

  if (process.env.GEMINI_API_KEY) {
    try {
      const { parsed, model } = await extractWithGemini(rawText, attachment);
      return {
        submission: buildSubmissionFromExtracted(parsed),
        meta: {
          mode: 'gemini-llm',
          model,
          latencyMs: Date.now() - start,
          notes: `Extracted structured Indian KYC fields via live Gemini API (${model})${
            attachment ? ` + attachment '${attachment.fileName}'` : ''
          }.`,
        },
      };
    } catch (err: any) {
      failureReason = `Gemini failed (${err.message})`;
      console.warn('Gemini extraction failed, falling back to local parser:', err.message);
    }
  }

  if (process.env.OPENAI_API_KEY && rawText) {
    try {
      const { parsed, model } = await extractWithOpenAI(rawText);
      return {
        submission: buildSubmissionFromExtracted(parsed),
        meta: {
          mode: 'openai-llm',
          model,
          latencyMs: Date.now() - start,
          notes: `Extracted structured Indian KYC fields via live OpenAI API (${model}).`,
        },
      };
    } catch (err: any) {
      failureReason = `${failureReason ? failureReason + '; ' : ''}OpenAI failed (${err.message})`;
      console.warn('OpenAI extraction failed, falling back to local parser:', err.message);
    }
  }

  const parsedFallback = extractWithLocalFallback(rawText);
  return {
    submission: buildSubmissionFromExtracted(parsedFallback),
    meta: {
      mode: 'local-fallback',
      latencyMs: Date.now() - start,
      notes: failureReason
        ? `${failureReason} — used local regex fallback.`
        : 'No GEMINI_API_KEY/OPENAI_API_KEY found in runtime environment (redeploy on Vercel after adding env vars). Used local regex fallback.',
    },
  };
}
