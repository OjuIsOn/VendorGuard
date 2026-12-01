# Zamp VendorGuard · Indian Vendor Onboarding & AP Fraud Prevention

> **AI Solutions Analyst Case Study — PS-2: Operations (Vendor Onboarding)**  
> Built with Next.js 14, TypeScript, Tailwind CSS, and Deterministic Indian KYC/AP Rules.

---

## Quick Start & Deployment

### Run Locally
```bash
npm install
cp .env.example .env.local   # Optional: add GEMINI_API_KEY or OPENAI_API_KEY for live LLM extraction
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)**.

### Deploy on Vercel
1. Push this repository to GitHub.
2. Import it in **[vercel.com](https://vercel.com)** → **Add New Project**.
3. *(Optional)* Add `GEMINI_API_KEY` (or `OPENAI_API_KEY`) under **Environment Variables** for live AI extraction on raw emails/PDFs.
4. Click **Deploy**.

---

## What It Does (and Deliberate Scope)

### What This Prototype Verifies Live
- **Mandatory KYC Completeness:** PAN Card, GST Certificate (REG-06), and Cancelled Cheque.
- **Indian Statutory Syntax & Math (`lib/rules/deterministic.ts`):**
  - **PAN (`TAX-001`):** 10-character format (`AAAAA9999A`) + 4th-character entity constitution match (`C` for Pvt/Public Ltd, `F` for LLP/Partnership, `P` for Proprietorship).
  - **GSTIN (`TAX-002`):** 15-character structure, state code alignment (`29` = Karnataka, `27` = Maharashtra, etc.), and **embedded PAN cross-check** (chars 3–12 must equal the submitted PAN).
  - **Banking (`BANK-001`):** 11-character RBI IFSC format (`^[A-Z]{4}0[A-Z0-9]{6}$`) + corporate Current Account check.
  - **GST Status (`ENT-001`):** Flags `Suspended` or `Cancelled` GST certificates.
- **Cross-Document Identity Reconciliation (`lib/rules/reconciliation.ts`):**
  - Resolves **GST Trade Name vs Legal Name** without false rejections.
  - Catches **Cancelled Cheque Beneficiary Mismatches** (payment diversion / BEC fraud).
- **Automated Decision & Follow-up (`lib/rules/risk-engine.ts`, `lib/email-generator.ts`):**
  - Routes into `APPROVED`, `PENDING`, or `REJECTED` with a transparent 0–100 risk score.
  - Generates an ERP Vendor Master payload (`ACTIVE_PAYABLE`) or an itemized vendor clarification email.

### What It Intentionally Scopes Out (Production Roadmap)
- **Live Government Registry Lookups (GSTN Portal, Income Tax PAN API, MCA CIN) & IMPS Penny-Drop:**  
  In production, Stage 2 plugs into commercial KYC aggregator APIs (e.g., Karza, Signzy, Setu, Sandbox). They are intentionally left out here because live KYC APIs require paid enterprise credentials and synthetic demo vendors do not exist in live government records.

---

## The 5 Demo Scenarios (Blind Backend)

The backend (`/api/process`) has zero knowledge of test presets—it evaluates every payload dynamically from scratch:

| Scenario | Profile | Outcome |
| :--- | :--- | :--- |
| **0. Happy Path** | Mehta Precision Components Pvt Ltd (Karnataka) | **APPROVED** (`0/100`) |
| **1. Payment Diversion Fraud** | Vayu Cloud Technologies Pvt Ltd (Cheque in "Rahul Enterprises" Savings A/C) | **REJECTED** (`75/100`) |
| **2. GST Trade Name Hierarchy** | Applies as "SwiftHaul Logistics"; PAN/Cheque under "Kaveri Freight Systems Pvt Ltd" | **APPROVED** (`0/100`) |
| **3. State Mismatch & Missing Doc** | Telangana vendor with Maharashtra GSTIN (`27...`) & missing Cancelled Cheque | **PENDING** (`65/100`) |
| **4. Wrong PAN Type & Suspended GST** | Pvt Ltd company with Proprietor PAN (`4th char P`) & `Suspended` GST | **PENDING** (`70/100`) |
