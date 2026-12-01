import { VendorSubmissionInput } from '@/types/vendor';

export interface SampleScenario {
  id: string;
  name: string;
  tag: string;
  badgeColor: string;
  expectedOutcome: 'APPROVED' | 'PENDING' | 'REJECTED';
  description: string;
  payload: VendorSubmissionInput;
}

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'scenario-happy-path',
    name: 'Happy Path: Bengaluru Pvt Ltd',
    tag: 'Clean Indian KYC',
    badgeColor: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    expectedOutcome: 'APPROVED',
    description:
      'Valid Company PAN (4th char C), matching Karnataka GSTIN (29), valid HDFC IFSC, Current Account, and aligned documents.',
    payload: {
      submissionId: 'SUB-IN-2026-001',
      vendorName: 'Mehta Precision Components Private Limited',
      entityType: 'Private Limited',
      panNumber: 'AABCM4821K',
      gstin: '29AABCM4821K1Z5',
      state: 'Karnataka',
      country: 'India',
      contactEmail: 'accounts@mehtaprecision.in',
      contactName: 'Rohan Mehta',
      bankingInfo: {
        bankName: 'HDFC Bank Ltd',
        accountHolderName: 'Mehta Precision Components Private Limited',
        ifscCode: 'HDFC0000240',
        accountNumber: '50200048192014',
        accountType: 'Current',
      },
      documents: [
        {
          id: 'doc-pan-001',
          type: 'pan_card',
          fileName: 'PAN_Mehta_Precision_AABCM4821K.pdf',
          fileSize: '310 KB',
          uploadedAt: '2026-11-28T10:14:00Z',
          extractedFields: {
            panNumber: 'AABCM4821K',
            nameOnPan: 'Mehta Precision Components Private Limited',
          },
        },
        {
          id: 'doc-gst-001',
          type: 'gst_certificate',
          fileName: 'GST_REG06_Karnataka_Mehta.pdf',
          fileSize: '540 KB',
          uploadedAt: '2026-11-28T10:14:00Z',
          extractedFields: {
            gstin: '29AABCM4821K1Z5',
            legalName: 'Mehta Precision Components Private Limited',
            tradeName: '',
            registrationStatus: 'Active',
          },
        },
        {
          id: 'doc-chq-001',
          type: 'cancelled_cheque',
          fileName: 'Cancelled_Cheque_HDFC_Mehta.pdf',
          fileSize: '420 KB',
          uploadedAt: '2026-11-28T10:15:00Z',
          extractedFields: {
            accountHolderName: 'Mehta Precision Components Private Limited',
            ifscCode: 'HDFC0000240',
            accountNumber: '50200048192014',
          },
        },
      ],
    },
  },
  {
    id: 'scenario-fraud-cheque',
    name: 'Fraud Trap: Cheque Name Mismatch',
    tag: 'Payment Diversion Risk',
    badgeColor: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    expectedOutcome: 'REJECTED',
    description:
      'Vendor claims to be Vayu Cloud Technologies Pvt Ltd, but attaches a Savings account cheque in the name of an unrelated third party (Rahul Enterprises).',
    payload: {
      submissionId: 'SUB-IN-2026-002',
      vendorName: 'Vayu Cloud Technologies Pvt Ltd',
      entityType: 'Private Limited',
      panNumber: 'AAACV7192D',
      gstin: '27AAACV7192D1Z8',
      state: 'Maharashtra',
      country: 'India',
      contactEmail: 'billing@vayucloud.co.in',
      contactName: 'Vikram Deshmukh',
      bankingInfo: {
        bankName: 'ICICI Bank Ltd',
        accountHolderName: 'Rahul Enterprises',
        ifscCode: 'ICIC0000391',
        accountNumber: '039101504829',
        accountType: 'Savings',
      },
      documents: [
        {
          id: 'doc-pan-002',
          type: 'pan_card',
          fileName: 'VayuCloud_PAN.pdf',
          fileSize: '280 KB',
          uploadedAt: '2026-11-29T11:20:00Z',
          extractedFields: {
            panNumber: 'AAACV7192D',
            nameOnPan: 'Vayu Cloud Technologies Private Limited',
          },
        },
        {
          id: 'doc-gst-002',
          type: 'gst_certificate',
          fileName: 'VayuCloud_GST_MH.pdf',
          fileSize: '490 KB',
          uploadedAt: '2026-11-29T11:21:00Z',
          extractedFields: {
            gstin: '27AAACV7192D1Z8',
            legalName: 'Vayu Cloud Technologies Private Limited',
            tradeName: '',
            registrationStatus: 'Active',
          },
        },
        {
          id: 'doc-chq-002',
          type: 'cancelled_cheque',
          fileName: 'Cheque_ICICI_Scan.pdf',
          fileSize: '610 KB',
          uploadedAt: '2026-11-29T11:22:00Z',
          extractedFields: {
            accountHolderName: 'Rahul Enterprises',
            ifscCode: 'ICIC0000391',
            accountNumber: '039101504829',
          },
        },
      ],
    },
  },
  {
    id: 'scenario-trade-name',
    name: 'Trade Name vs Legal Name (GST)',
    tag: 'Trade Name Resolution',
    badgeColor: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    expectedOutcome: 'APPROVED',
    description:
      'Vendor applies under brand name "SwiftHaul Logistics", while PAN & Cheque are under parent legal entity "Kaveri Freight Systems Pvt Ltd".',
    payload: {
      submissionId: 'SUB-IN-2026-003',
      vendorName: 'SwiftHaul Logistics',
      tradeName: 'SwiftHaul Logistics',
      entityType: 'Private Limited',
      panNumber: 'AABCK8391R',
      gstin: '06AABCK8391R1Z2',
      state: 'Haryana',
      country: 'India',
      contactEmail: 'finance@swifthaul.in',
      contactName: 'Ananya Verma',
      bankingInfo: {
        bankName: 'State Bank of India',
        accountHolderName: 'Kaveri Freight Systems Private Limited',
        ifscCode: 'SBIN0000691',
        accountNumber: '38910294810',
        accountType: 'Current',
      },
      documents: [
        {
          id: 'doc-pan-003',
          type: 'pan_card',
          fileName: 'PAN_Kaveri_Freight.pdf',
          fileSize: '305 KB',
          uploadedAt: '2026-11-29T15:00:00Z',
          extractedFields: {
            panNumber: 'AABCK8391R',
            nameOnPan: 'Kaveri Freight Systems Private Limited',
          },
        },
        {
          id: 'doc-gst-003',
          type: 'gst_certificate',
          fileName: 'GST_REG06_Kaveri_DBA_SwiftHaul.pdf',
          fileSize: '580 KB',
          uploadedAt: '2026-11-29T15:01:00Z',
          extractedFields: {
            gstin: '06AABCK8391R1Z2',
            legalName: 'Kaveri Freight Systems Private Limited',
            tradeName: 'SwiftHaul Logistics',
            registrationStatus: 'Active',
          },
        },
        {
          id: 'doc-chq-003',
          type: 'cancelled_cheque',
          fileName: 'SBI_Cancelled_Cheque_Kaveri.pdf',
          fileSize: '460 KB',
          uploadedAt: '2026-11-29T15:02:00Z',
          extractedFields: {
            accountHolderName: 'Kaveri Freight Systems Private Limited',
            ifscCode: 'SBIN0000691',
            accountNumber: '38910294810',
          },
        },
      ],
    },
  },
  {
    id: 'scenario-gst-state-mismatch',
    name: 'GST State Mismatch & Missing Cheque',
    tag: 'Actionable Remediation',
    badgeColor: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    expectedOutcome: 'PENDING',
    description:
      'Vendor declares Telangana, but submitted a Maharashtra GSTIN (27...) and forgot to attach the Cancelled Cheque.',
    payload: {
      submissionId: 'SUB-IN-2026-004',
      vendorName: 'Deccan Agro Exports LLP',
      entityType: 'LLP',
      panNumber: 'AABFD9912E',
      gstin: '27AABFD9912E1Z4',
      state: 'Telangana',
      country: 'India',
      contactEmail: 'ap@deccanagro.in',
      contactName: 'Karthik Reddy',
      bankingInfo: {
        bankName: 'Axis Bank Ltd',
        accountHolderName: 'Deccan Agro Exports LLP',
        ifscCode: 'UTIB0000104',
        accountNumber: '919020038471920',
        accountType: 'Current',
      },
      documents: [
        {
          id: 'doc-pan-004',
          type: 'pan_card',
          fileName: 'DeccanAgro_LLP_PAN.pdf',
          fileSize: '295 KB',
          uploadedAt: '2026-11-30T09:10:00Z',
          extractedFields: {
            panNumber: 'AABFD9912E',
            nameOnPan: 'Deccan Agro Exports LLP',
          },
        },
        {
          id: 'doc-gst-004',
          type: 'gst_certificate',
          fileName: 'DeccanAgro_GST_Old_MH.pdf',
          fileSize: '510 KB',
          uploadedAt: '2026-11-30T09:11:00Z',
          extractedFields: {
            gstin: '27AABFD9912E1Z4',
            legalName: 'Deccan Agro Exports LLP',
            tradeName: '',
            registrationStatus: 'Active',
          },
        },
      ],
    },
  },
  {
    id: 'scenario-pan-type-suspended',
    name: 'Personal PAN for Pvt Ltd & Suspended GST',
    tag: 'Statutory Compliance',
    badgeColor: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    expectedOutcome: 'PENDING',
    description:
      'Company registered as Private Limited, but submitted an individual Proprietor PAN (4th char P) and a Suspended GST certificate.',
    payload: {
      submissionId: 'SUB-IN-2026-005',
      vendorName: 'Nakshatra Digital Solutions Private Limited',
      entityType: 'Private Limited',
      panNumber: 'BGHPN4102M',
      gstin: '33BGHPN4102M1Z9',
      state: 'Tamil Nadu',
      country: 'India',
      contactEmail: 'accounts@nakshatradigital.in',
      contactName: 'Priya Sundaram',
      bankingInfo: {
        bankName: 'Kotak Mahindra Bank',
        accountHolderName: 'Nakshatra Digital Solutions Private Limited',
        ifscCode: 'KKBK0000461',
        accountNumber: '7412904810',
        accountType: 'Current',
      },
      documents: [
        {
          id: 'doc-pan-005',
          type: 'pan_card',
          fileName: 'Founder_Personal_PAN.pdf',
          fileSize: '250 KB',
          uploadedAt: '2026-11-30T11:00:00Z',
          extractedFields: {
            panNumber: 'BGHPN4102M',
            nameOnPan: 'Nakshatra Digital Solutions Private Limited',
          },
        },
        {
          id: 'doc-gst-005',
          type: 'gst_certificate',
          fileName: 'GST_REG06_TN_Suspended.pdf',
          fileSize: '490 KB',
          uploadedAt: '2026-11-30T11:01:00Z',
          extractedFields: {
            gstin: '33BGHPN4102M1Z9',
            legalName: 'Nakshatra Digital Solutions Private Limited',
            tradeName: '',
            registrationStatus: 'Suspended',
          },
        },
        {
          id: 'doc-chq-005',
          type: 'cancelled_cheque',
          fileName: 'Kotak_Cancelled_Cheque.pdf',
          fileSize: '430 KB',
          uploadedAt: '2026-11-30T11:02:00Z',
          extractedFields: {
            accountHolderName: 'Nakshatra Digital Solutions Private Limited',
            ifscCode: 'KKBK0000461',
            accountNumber: '7412904810',
          },
        },
      ],
    },
  },
];
