import { VendorSubmissionInput } from '@/types/vendor';

export interface SampleScenario {
  id: string;
  name: string;
  tag: string;
  badgeColor: string;
  expectedOutcome: 'APPROVED' | 'PENDING' | 'REJECTED';
  description: string;
  keyDifferentiator: string;
  payload: VendorSubmissionInput;
}

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'scenario-happy-path',
    name: 'Happy Path: Standard US LLC',
    tag: 'Baseline Happy Path',
    badgeColor: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    expectedOutcome: 'APPROVED',
    description: 'Clean domestic vendor with matching legal W-9, Tier-1 corporate bank account, and active $2M liability insurance.',
    keyDifferentiator: 'Instant automated approval (<1s) and zero human touch required.',
    payload: {
      submissionId: 'SUB-2026-001',
      vendorName: 'Acme Cloud Infrastructure LLC',
      entityType: 'LLC',
      taxId: '12-3456789',
      taxIdType: 'EIN',
      country: 'United States',
      address: {
        line1: '100 Innovation Way, Suite 400',
        city: 'Austin',
        state: 'TX',
        postalCode: '78701',
        country: 'United States',
      },
      contactEmail: 'billing@acmecloud.io',
      contactName: 'Sarah Jenkins',
      bankingInfo: {
        bankName: 'JPMorgan Chase Bank, N.A.',
        accountHolderName: 'Acme Cloud Infrastructure LLC',
        routingNumber: '021000021', // Valid Chase ABA routing
        accountNumber: '8839201948',
        accountType: 'Checking',
      },
      documents: [
        {
          id: 'doc-w9-001',
          type: 'w9',
          fileName: 'W9_Acme_Cloud_Infrastructure_Signed.pdf',
          fileSize: '412 KB',
          uploadedAt: '2026-11-28T10:14:00Z',
          extractedFields: {
            legalName: 'Acme Cloud Infrastructure LLC',
            dba: '',
            taxClassification: 'Limited Liability Company',
            ein: '12-3456789',
            isSigned: true,
            signatureDate: '2026-01-10',
          },
        },
        {
          id: 'doc-bank-001',
          type: 'voided_check',
          fileName: 'Voided_Check_Chase_Acme.pdf',
          fileSize: '680 KB',
          uploadedAt: '2026-11-28T10:14:00Z',
          extractedFields: {
            accountHolderName: 'Acme Cloud Infrastructure LLC',
            bankName: 'JPMorgan Chase Bank, N.A.',
            routingNumber: '021000021',
            accountNumber: '8839201948',
          },
        },
        {
          id: 'doc-coi-001',
          type: 'coi',
          fileName: 'ACORD_25_Certificate_Insurance.pdf',
          fileSize: '1.2 MB',
          uploadedAt: '2026-11-28T10:15:00Z',
          extractedFields: {
            insuredName: 'Acme Cloud Infrastructure LLC',
            policyNumber: 'GL-9938210-26',
            effectiveDate: '2026-01-01',
            expirationDate: '2027-01-01',
            generalAggregateLimit: 2000000,
            eachOccurrenceLimit: 1000000,
          },
        },
      ],
    },
  },
  {
    id: 'scenario-fraud-mismatch',
    name: 'High-Risk BEC: Bank Account Mismatch',
    tag: 'Critical Fraud Trap',
    badgeColor: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    expectedOutcome: 'REJECTED',
    description: 'Vendor claims to be "Apex Cloud Technologies Inc", but the banking document routes to "Apex Media & Holdings LLC" at an online neo-bank.',
    keyDifferentiator: 'Catches sophisticated payment diversion fraud that would slip past basic text scanning.',
    payload: {
      submissionId: 'SUB-2026-002',
      vendorName: 'Apex Cloud Technologies Inc',
      entityType: 'Corporation',
      taxId: '45-9876543',
      taxIdType: 'EIN',
      country: 'United States',
      address: {
        line1: '450 Lexington Ave, Fl 12',
        city: 'New York',
        state: 'NY',
        postalCode: '10017',
        country: 'United States',
      },
      contactEmail: 'accounting@apexcloud-tech.com',
      contactName: 'David Sterling',
      bankingInfo: {
        bankName: 'Evolve Bank & Trust (Fintech Partner)',
        accountHolderName: 'Apex Media & Holdings LLC', // MISMATCH!
        routingNumber: '026014842', // High risk fintech routing
        accountNumber: '4491029381',
        accountType: 'Checking',
      },
      documents: [
        {
          id: 'doc-w9-002',
          type: 'w9',
          fileName: 'ApexCloud_W9_2026.pdf',
          fileSize: '320 KB',
          uploadedAt: '2026-11-29T14:20:00Z',
          extractedFields: {
            legalName: 'Apex Cloud Technologies Inc',
            dba: '',
            taxClassification: 'C Corporation',
            ein: '45-9876543',
            isSigned: true,
            signatureDate: '2026-02-14',
          },
        },
        {
          id: 'doc-bank-002',
          type: 'voided_check',
          fileName: 'Direct_Deposit_Form_Bank_Spec.pdf',
          fileSize: '510 KB',
          uploadedAt: '2026-11-29T14:21:00Z',
          extractedFields: {
            accountHolderName: 'Apex Media & Holdings LLC', // Discrepancy!
            bankName: 'Evolve Bank & Trust',
            routingNumber: '026014842',
            accountNumber: '4491029381',
          },
        },
        {
          id: 'doc-coi-002',
          type: 'coi',
          fileName: 'Apex_COI_Policy_2026.pdf',
          fileSize: '890 KB',
          uploadedAt: '2026-11-29T14:22:00Z',
          extractedFields: {
            insuredName: 'Apex Cloud Technologies Inc',
            policyNumber: 'PL-339102-NY',
            effectiveDate: '2026-03-01',
            expirationDate: '2027-03-01',
            generalAggregateLimit: 2000000,
          },
        },
      ],
    },
  },
  {
    id: 'scenario-dba-tradename',
    name: 'DBA / Trade Name Reconciliation',
    tag: 'Subtle Data Hierarchy',
    badgeColor: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    expectedOutcome: 'APPROVED',
    description: 'Submitted under trade name "BlueWave Logistics", while tax & bank records reflect legal entity "Oceanic Freight Systems LLC (DBA BlueWave)".',
    keyDifferentiator: 'Resolves legitimate corporate DBA parent/child structure without triggering a false-positive rejection.',
    payload: {
      submissionId: 'SUB-2026-003',
      vendorName: 'BlueWave Logistics',
      dba: 'BlueWave Logistics',
      entityType: 'LLC',
      taxId: '33-8712390',
      taxIdType: 'EIN',
      country: 'United States',
      address: {
        line1: '782 Harbor Blvd, Suite 210',
        city: 'Long Beach',
        state: 'CA',
        postalCode: '90802',
        country: 'United States',
      },
      contactEmail: 'payables@bluewave-logistics.com',
      contactName: 'Carlos Ramirez',
      bankingInfo: {
        bankName: 'Bank of America, N.A.',
        accountHolderName: 'Oceanic Freight Systems LLC', // Parent Legal entity
        routingNumber: '121000358', // Valid BoA routing
        accountNumber: '9920194821',
        accountType: 'Checking',
      },
      documents: [
        {
          id: 'doc-w9-003',
          type: 'w9',
          fileName: 'Oceanic_Freight_DBA_BlueWave_W9.pdf',
          fileSize: '450 KB',
          uploadedAt: '2026-11-29T16:00:00Z',
          extractedFields: {
            legalName: 'Oceanic Freight Systems LLC', // Box 1
            dba: 'BlueWave Logistics', // Box 2
            taxClassification: 'Limited Liability Company',
            ein: '33-8712390',
            isSigned: true,
            signatureDate: '2026-04-12',
          },
        },
        {
          id: 'doc-bank-003',
          type: 'voided_check',
          fileName: 'Voided_Check_OceanicFreight.pdf',
          fileSize: '710 KB',
          uploadedAt: '2026-11-29T16:01:00Z',
          extractedFields: {
            accountHolderName: 'Oceanic Freight Systems LLC',
            bankName: 'Bank of America, N.A.',
            routingNumber: '121000358',
            accountNumber: '9920194821',
          },
        },
        {
          id: 'doc-coi-003',
          type: 'coi',
          fileName: 'BlueWave_COI_Certificate.pdf',
          fileSize: '950 KB',
          uploadedAt: '2026-11-29T16:02:00Z',
          extractedFields: {
            insuredName: 'Oceanic Freight Systems LLC dba BlueWave Logistics',
            policyNumber: 'COMM-88192-CA',
            effectiveDate: '2026-01-01',
            expirationDate: '2027-01-01',
            generalAggregateLimit: 3000000,
          },
        },
      ],
    },
  },
  {
    id: 'scenario-expired-coi',
    name: 'Actionable Incomplete: Expired Insurance',
    tag: 'Automated Recovery Loop',
    badgeColor: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    expectedOutcome: 'PENDING',
    description: 'Submitted Certificate of Insurance expired on October 15, 2026, and liability coverage is only $1M instead of required $2M.',
    keyDifferentiator: 'Automatically drafts a polite, itemized remediation email to vendor with upload link.',
    payload: {
      submissionId: 'SUB-2026-004',
      vendorName: 'Vanguard Facilities Group LLC',
      entityType: 'LLC',
      taxId: '82-1928374',
      taxIdType: 'EIN',
      country: 'United States',
      address: {
        line1: '210 Industrial Parkway',
        city: 'Denver',
        state: 'CO',
        postalCode: '80202',
        country: 'United States',
      },
      contactEmail: 'operations@vanguardfacilities.com',
      contactName: 'Elena Rostova',
      bankingInfo: {
        bankName: 'Wells Fargo Bank, N.A.',
        accountHolderName: 'Vanguard Facilities Group LLC',
        routingNumber: '102000076', // Valid Wells Fargo routing
        accountNumber: '5501928301',
        accountType: 'Checking',
      },
      documents: [
        {
          id: 'doc-w9-004',
          type: 'w9',
          fileName: 'Vanguard_W9_Signed.pdf',
          fileSize: '390 KB',
          uploadedAt: '2026-11-30T09:10:00Z',
          extractedFields: {
            legalName: 'Vanguard Facilities Group LLC',
            taxClassification: 'Limited Liability Company',
            ein: '82-1928374',
            isSigned: true,
            signatureDate: '2026-05-18',
          },
        },
        {
          id: 'doc-bank-004',
          type: 'voided_check',
          fileName: 'WellsFargo_VoidedCheck.pdf',
          fileSize: '620 KB',
          uploadedAt: '2026-11-30T09:11:00Z',
          extractedFields: {
            accountHolderName: 'Vanguard Facilities Group LLC',
            bankName: 'Wells Fargo Bank, N.A.',
            routingNumber: '102000076',
            accountNumber: '5501928301',
          },
        },
        {
          id: 'doc-coi-004',
          type: 'coi',
          fileName: 'COI_Vanguard_GeneralLiability.pdf',
          fileSize: '780 KB',
          uploadedAt: '2026-11-30T09:12:00Z',
          extractedFields: {
            insuredName: 'Vanguard Facilities Group LLC',
            policyNumber: 'GL-109283-CO',
            effectiveDate: '2025-10-15',
            expirationDate: '2026-10-15', // EXPIRED!
            generalAggregateLimit: 1000000, // UNDER $2M LIMIT
          },
        },
      ],
    },
  },
  {
    id: 'scenario-cross-border',
    name: 'Cross-Border Tax Treaty Mismatch',
    tag: 'International Compliance',
    badgeColor: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    expectedOutcome: 'PENDING',
    description: 'UK supplier submitted a US domestic W-9 instead of Form W-8BEN-E, and provided a UK VAT number.',
    keyDifferentiator: 'Detects foreign jurisdiction and halts US domestic withholding setup before IRS penalties occur.',
    payload: {
      submissionId: 'SUB-2026-005',
      vendorName: 'Cobalt Systems Ltd',
      entityType: 'Non-US Entity',
      taxId: 'GB982736152',
      taxIdType: 'VAT',
      country: 'United Kingdom',
      address: {
        line1: '24 Silicon Roundabout',
        city: 'London',
        state: 'Greater London',
        postalCode: 'EC1V 1AB',
        country: 'United Kingdom',
      },
      contactEmail: 'finance@cobalt-systems.co.uk',
      contactName: 'Alistair Finch',
      bankingInfo: {
        bankName: 'Barclays Bank UK PLC',
        accountHolderName: 'Cobalt Systems Ltd',
        routingNumber: '021000021', // Intermediary routing
        accountNumber: 'GB29BARC20000012345678',
        accountType: 'Checking',
      },
      documents: [
        {
          id: 'doc-w9-005',
          type: 'w9', // Discrepancy: UK vendor submitted W-9
          fileName: 'W9_Cobalt_Systems_Incorrect.pdf',
          fileSize: '340 KB',
          uploadedAt: '2026-11-30T11:00:00Z',
          extractedFields: {
            legalName: 'Cobalt Systems Ltd',
            taxClassification: 'Foreign Corporation',
            ein: 'GB982736152',
            isSigned: true,
          },
        },
        {
          id: 'doc-bank-005',
          type: 'voided_check',
          fileName: 'Barclays_Bank_Verification_Letter.pdf',
          fileSize: '540 KB',
          uploadedAt: '2026-11-30T11:01:00Z',
          extractedFields: {
            accountHolderName: 'Cobalt Systems Ltd',
            bankName: 'Barclays Bank UK PLC',
            routingNumber: '021000021',
            accountNumber: 'GB29BARC20000012345678',
          },
        },
      ],
    },
  },
];
