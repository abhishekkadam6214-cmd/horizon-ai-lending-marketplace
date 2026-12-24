export type UserRole = "owner" | "lender";

export type PermissionKey =
  | "revenue"
  | "cashAndDebt"
  | "receivables"
  | "customerIdentities"
  | "invoiceDetails"
  | "productSales";

export type Permissions = Record<PermissionKey, boolean>;

export type DecisionStatus = "pending" | "approved" | "conditional" | "rejected";

export interface MonthlyRevenuePoint {
  month: string;
  shortMonth: string;
  revenue: number; // ₹ lakh
  isDipPeriod?: boolean;
}

export interface CustomerAccount {
  id: string;
  codeName: string; // Masked identity when customerIdentities is OFF
  name: string;
  sector: string;
  annualRevenue: number; // ₹ lakh (sum = 655.78)
  revenueSharePct: number;
  pendingReceivable: number; // ₹ lakh (sum = 105.77)
  bucket0to30: number;
  bucket31to60: number;
  bucket61to90: number;
  bucket90Plus: number;
  maxDaysOverdue: number;
  priority: "High" | "Medium" | "Low";
  recommendedAction: string;
  isTopThree: boolean;
}

export interface InvoiceRecord {
  id: string;
  customerId: string;
  customerCode: string;
  customerName: string;
  issueDate: string;
  dueDate: string;
  daysOutstanding: number;
  bucket: "0-30" | "31-60" | "61-90" | "90+";
  amount: number; // ₹ lakh
  productCategory: string;
  status: "Current" | "Due Soon" | "Overdue" | "Severely Overdue";
}

export interface ProductLine {
  id: string;
  name: string;
  annualRevenue: number; // ₹ lakh (sum = 655.78)
  sharePct: number;
  applicationNote: string;
}

export interface PermissionMeta {
  key: PermissionKey;
  label: string;
  description: string;
  impactWhenHidden: string;
  sensitivity: "Standard" | "Elevated" | "Confidential";
}

export interface AccessRequest {
  id: string;
  permissionKey: PermissionKey;
  requestedBy: string;
  reason: string;
  requestedAt: string;
  status: "pending" | "approved" | "declined";
}

export interface LoanParams {
  amountLakhs: number;
  interestRatePct: number;
  tenureYears: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  perspective: UserRole;
  isError?: boolean;
}

export const COMPANY_PROFILE = {
  name: "Shree Ganesh Polymers",
  ownerName: "Mr. Kulkarni",
  ownerTitle: "Managing Director & Proprietor",
  lenderName: "Ms. Iyer",
  lenderTitle: "Senior Credit Officer",
  location: "Chakan MIDC, Pune",
  industry: "Precision Injection Moulding & Industrial Polymers",
  loanPurpose: "Acquisition of automated high-tonnage injection moulding machine",
  requestedLoanLakhs: 45.0,
  defaultRatePct: 12.0,
  defaultTenureYears: 5,
  defaultEmiRupees: 100100,
  annualRevenueLakhs: 655.78,
  averageMonthlyRevenueLakhs: 54.65,
  outstandingReceivablesLakhs: 105.77,
  supplierPayablesLakhs: 35.12,
  closingBookCashLakhs: 67.39,
  existingLoanBalanceLakhs: 14.8,
  topThreeConcentrationPct: 47.92,
  dscrProxyWithNewLoan: 2.1,
  datasetPeriod: "Dec 2025 – Nov 2026",
  applicationRef: "HRZ-2026-SGP-045",
};

export const MONTHLY_REVENUE: MonthlyRevenuePoint[] = [
  { month: "December", shortMonth: "Dec", revenue: 52.6 },
  { month: "January", shortMonth: "Jan", revenue: 53.8 },
  { month: "February", shortMonth: "Feb", revenue: 56.29 },
  { month: "March", shortMonth: "Mar", revenue: 60.99 },
  { month: "April", shortMonth: "Apr", revenue: 55.77 },
  { month: "May", shortMonth: "May", revenue: 53.28 },
  { month: "June", shortMonth: "Jun", revenue: 46.77, isDipPeriod: true },
  { month: "July", shortMonth: "Jul", revenue: 47.51, isDipPeriod: true },
  { month: "August", shortMonth: "Aug", revenue: 54.14 },
  { month: "September", shortMonth: "Sep", revenue: 56.36 },
  { month: "October", shortMonth: "Oct", revenue: 61.5 },
  { month: "November", shortMonth: "Nov", revenue: 56.77 },
];

/**
 * Illustrative customer-level breakdown strictly reconciled to:
 * - Annual Revenue: ₹655.78 lakh (Top 3 = ₹314.25 lakh = 47.92%)
 * - Outstanding Receivables: ₹105.77 lakh
 */
export const CUSTOMER_ACCOUNTS: CustomerAccount[] = [
  {
    id: "cust-1",
    codeName: "Account A",
    name: "Precision Auto Components Pvt. Ltd.",
    sector: "Automotive Tier-1",
    annualRevenue: 132.4,
    revenueSharePct: 20.19,
    pendingReceivable: 24.85,
    bucket0to30: 0,
    bucket31to60: 5.0,
    bucket61to90: 8.65,
    bucket90Plus: 11.2,
    maxDaysOverdue: 98,
    priority: "High",
    recommendedAction: "Escalate immediately — ₹19.85L past 60 days; agree phased settlement schedule.",
    isTopThree: true,
  },
  {
    id: "cust-2",
    codeName: "Account B",
    name: "Sahyadri Packaging Systems",
    sector: "Industrial Packaging",
    annualRevenue: 101.65,
    revenueSharePct: 15.5,
    pendingReceivable: 18.4,
    bucket0to30: 4.0,
    bucket31to60: 8.3,
    bucket61to90: 6.1,
    bucket90Plus: 0,
    maxDaysOverdue: 78,
    priority: "High",
    recommendedAction: "Follow up this week — ₹6.10L past 60 days; tie next dispatch to partial clearance.",
    isTopThree: true,
  },
  {
    id: "cust-3",
    codeName: "Account C",
    name: "Bharat Electroplast Ltd.",
    sector: "Electrical Housings",
    annualRevenue: 80.2,
    revenueSharePct: 12.23,
    pendingReceivable: 15.62,
    bucket0to30: 5.0,
    bucket31to60: 10.62,
    bucket61to90: 0,
    bucket90Plus: 0,
    maxDaysOverdue: 45,
    priority: "Medium",
    recommendedAction: "Send polite payment reminder before ₹10.62L rolls into 61–90 day bucket.",
    isTopThree: true,
  },
  {
    id: "cust-4",
    codeName: "Account D",
    name: "Chakan Mould & Die Works",
    sector: "Tooling & OEM Parts",
    annualRevenue: 84.1,
    revenueSharePct: 12.82,
    pendingReceivable: 13.2,
    bucket0to30: 0,
    bucket31to60: 3.0,
    bucket61to90: 5.7,
    bucket90Plus: 4.5,
    maxDaysOverdue: 104,
    priority: "High",
    recommendedAction: "Call accounts head — oldest invoice at 104 days; prioritize ₹4.50L recovery.",
    isTopThree: false,
  },
  {
    id: "cust-5",
    codeName: "Account E",
    name: "Konkan Consumer Containers",
    sector: "Consumer Goods",
    annualRevenue: 76.43,
    revenueSharePct: 11.65,
    pendingReceivable: 11.4,
    bucket0to30: 11.4,
    bucket31to60: 0,
    bucket61to90: 0,
    bucket90Plus: 0,
    maxDaysOverdue: 11,
    priority: "Low",
    recommendedAction: "Within standard credit terms; monitor upcoming due date.",
    isTopThree: false,
  },
  {
    id: "cust-6",
    codeName: "Account F",
    name: "Deccan Pharma Closures",
    sector: "Pharma Packaging",
    annualRevenue: 68.5,
    revenueSharePct: 10.45,
    pendingReceivable: 9.8,
    bucket0to30: 5.6,
    bucket31to60: 4.2,
    bucket61to90: 0,
    bucket90Plus: 0,
    maxDaysOverdue: 39,
    priority: "Medium",
    recommendedAction: "Confirm GRN approval and schedule ₹4.20L NEFT transfer.",
    isTopThree: false,
  },
  {
    id: "cust-7",
    codeName: "Account G",
    name: "Western Industrial Plastics",
    sector: "Industrial Supplies",
    annualRevenue: 62.1,
    revenueSharePct: 9.47,
    pendingReceivable: 7.6,
    bucket0to30: 4.5,
    bucket31to60: 0,
    bucket61to90: 3.1,
    bucket90Plus: 0,
    maxDaysOverdue: 63,
    priority: "Medium",
    recommendedAction: "Request payment date commitment on ₹3.10L invoice just past 60 days.",
    isTopThree: false,
  },
  {
    id: "cust-8",
    codeName: "Account H",
    name: "Pimpri Tooling Solutions",
    sector: "Engineering Hardware",
    annualRevenue: 50.4,
    revenueSharePct: 7.69,
    pendingReceivable: 4.9,
    bucket0to30: 4.9,
    bucket31to60: 0,
    bucket61to90: 0,
    bucket90Plus: 0,
    maxDaysOverdue: 7,
    priority: "Low",
    recommendedAction: "Current invoice; no escalation needed.",
    isTopThree: false,
  },
];

export const AGEING_BUCKETS = [
  { bucket: "0–30 days", amount: 35.4, pct: 33.47, riskLabel: "Current", color: "#059669" },
  { bucket: "31–60 days", amount: 31.12, pct: 29.42, riskLabel: "Watch", color: "#0b1f3a" },
  { bucket: "61–90 days", amount: 23.55, pct: 22.27, riskLabel: "Overdue", color: "#d97706" },
  { bucket: "90+ days", amount: 15.7, pct: 14.84, riskLabel: "High Risk", color: "#dc2626" },
];

export const INVOICE_RECORDS: InvoiceRecord[] = [
  {
    id: "SGP-26-102",
    customerId: "cust-4",
    customerCode: "Account D",
    customerName: "Chakan Mould & Die Works",
    issueDate: "12 Aug 2026",
    dueDate: "11 Sep 2026",
    daysOutstanding: 104,
    bucket: "90+",
    amount: 4.5,
    productCategory: "Automotive Components",
    status: "Severely Overdue",
  },
  {
    id: "SGP-26-104",
    customerId: "cust-1",
    customerCode: "Account A",
    customerName: "Precision Auto Components Pvt. Ltd.",
    issueDate: "18 Aug 2026",
    dueDate: "17 Sep 2026",
    daysOutstanding: 98,
    bucket: "90+",
    amount: 11.2,
    productCategory: "Automotive Components",
    status: "Severely Overdue",
  },
  {
    id: "SGP-26-115",
    customerId: "cust-2",
    customerCode: "Account B",
    customerName: "Sahyadri Packaging Systems",
    issueDate: "07 Sep 2026",
    dueDate: "07 Oct 2026",
    daysOutstanding: 78,
    bucket: "61-90",
    amount: 6.1,
    productCategory: "Industrial Packaging",
    status: "Overdue",
  },
  {
    id: "SGP-26-118",
    customerId: "cust-1",
    customerCode: "Account A",
    customerName: "Precision Auto Components Pvt. Ltd.",
    issueDate: "11 Sep 2026",
    dueDate: "11 Oct 2026",
    daysOutstanding: 74,
    bucket: "61-90",
    amount: 8.65,
    productCategory: "Automotive Components",
    status: "Overdue",
  },
  {
    id: "SGP-26-121",
    customerId: "cust-4",
    customerCode: "Account D",
    customerName: "Chakan Mould & Die Works",
    issueDate: "17 Sep 2026",
    dueDate: "17 Oct 2026",
    daysOutstanding: 68,
    bucket: "61-90",
    amount: 5.7,
    productCategory: "Electrical Enclosures",
    status: "Overdue",
  },
  {
    id: "SGP-26-123",
    customerId: "cust-7",
    customerCode: "Account G",
    customerName: "Western Industrial Plastics",
    issueDate: "22 Sep 2026",
    dueDate: "22 Oct 2026",
    daysOutstanding: 63,
    bucket: "61-90",
    amount: 3.1,
    productCategory: "Industrial Packaging",
    status: "Overdue",
  },
  {
    id: "SGP-26-129",
    customerId: "cust-2",
    customerCode: "Account B",
    customerName: "Sahyadri Packaging Systems",
    issueDate: "08 Oct 2026",
    dueDate: "07 Nov 2026",
    daysOutstanding: 47,
    bucket: "31-60",
    amount: 8.3,
    productCategory: "Industrial Packaging",
    status: "Due Soon",
  },
  {
    id: "SGP-26-130",
    customerId: "cust-3",
    customerCode: "Account C",
    customerName: "Bharat Electroplast Ltd.",
    issueDate: "10 Oct 2026",
    dueDate: "09 Nov 2026",
    daysOutstanding: 45,
    bucket: "31-60",
    amount: 10.62,
    productCategory: "Electrical Enclosures",
    status: "Due Soon",
  },
  {
    id: "SGP-26-132",
    customerId: "cust-1",
    customerCode: "Account A",
    customerName: "Precision Auto Components Pvt. Ltd.",
    issueDate: "13 Oct 2026",
    dueDate: "12 Nov 2026",
    daysOutstanding: 42,
    bucket: "31-60",
    amount: 5.0,
    productCategory: "Automotive Components",
    status: "Due Soon",
  },
  {
    id: "SGP-26-134",
    customerId: "cust-6",
    customerCode: "Account F",
    customerName: "Deccan Pharma Closures",
    issueDate: "16 Oct 2026",
    dueDate: "15 Nov 2026",
    daysOutstanding: 39,
    bucket: "31-60",
    amount: 4.2,
    productCategory: "Pharma & Consumer Closures",
    status: "Due Soon",
  },
  {
    id: "SGP-26-138",
    customerId: "cust-4",
    customerCode: "Account D",
    customerName: "Chakan Mould & Die Works",
    issueDate: "19 Oct 2026",
    dueDate: "18 Nov 2026",
    daysOutstanding: 36,
    bucket: "31-60",
    amount: 3.0,
    productCategory: "Automotive Components",
    status: "Due Soon",
  },
  {
    id: "SGP-26-144",
    customerId: "cust-2",
    customerCode: "Account B",
    customerName: "Sahyadri Packaging Systems",
    issueDate: "06 Nov 2026",
    dueDate: "06 Dec 2026",
    daysOutstanding: 18,
    bucket: "0-30",
    amount: 4.0,
    productCategory: "Industrial Packaging",
    status: "Current",
  },
  {
    id: "SGP-26-146",
    customerId: "cust-3",
    customerCode: "Account C",
    customerName: "Bharat Electroplast Ltd.",
    issueDate: "10 Nov 2026",
    dueDate: "10 Dec 2026",
    daysOutstanding: 14,
    bucket: "0-30",
    amount: 5.0,
    productCategory: "Electrical Enclosures",
    status: "Current",
  },
  {
    id: "SGP-26-147",
    customerId: "cust-7",
    customerCode: "Account G",
    customerName: "Western Industrial Plastics",
    issueDate: "08 Nov 2026",
    dueDate: "08 Dec 2026",
    daysOutstanding: 16,
    bucket: "0-30",
    amount: 4.5,
    productCategory: "Industrial Packaging",
    status: "Current",
  },
  {
    id: "SGP-26-148",
    customerId: "cust-5",
    customerCode: "Account E",
    customerName: "Konkan Consumer Containers",
    issueDate: "13 Nov 2026",
    dueDate: "13 Dec 2026",
    daysOutstanding: 11,
    bucket: "0-30",
    amount: 11.4,
    productCategory: "Pharma & Consumer Closures",
    status: "Current",
  },
  {
    id: "SGP-26-149",
    customerId: "cust-6",
    customerCode: "Account F",
    customerName: "Deccan Pharma Closures",
    issueDate: "15 Nov 2026",
    dueDate: "15 Dec 2026",
    daysOutstanding: 9,
    bucket: "0-30",
    amount: 5.6,
    productCategory: "Pharma & Consumer Closures",
    status: "Current",
  },
  {
    id: "SGP-26-150",
    customerId: "cust-8",
    customerCode: "Account H",
    customerName: "Pimpri Tooling Solutions",
    issueDate: "17 Nov 2026",
    dueDate: "17 Dec 2026",
    daysOutstanding: 7,
    bucket: "0-30",
    amount: 4.9,
    productCategory: "Automotive Components",
    status: "Current",
  },
];

export const PRODUCT_LINES: ProductLine[] = [
  {
    id: "prod-1",
    name: "Automotive Injection-Moulded Components",
    annualRevenue: 248.6,
    sharePct: 37.91,
    applicationNote: "Interior trims, brackets, and under-hood housings for Chakan OEMs.",
  },
  {
    id: "prod-2",
    name: "Industrial Packaging & Crates",
    annualRevenue: 182.4,
    sharePct: 27.81,
    applicationNote: "Returnable transit trays, stackable bins, and polymer drums.",
  },
  {
    id: "prod-3",
    name: "Electrical Enclosures & Housings",
    annualRevenue: 126.18,
    sharePct: 19.24,
    applicationNote: "Flame-retardant switchgear boxes and junction casings.",
  },
  {
    id: "prod-4",
    name: "Pharma & Consumer Closures",
    annualRevenue: 98.6,
    sharePct: 15.04,
    applicationNote: "Tamper-evident caps, dispensers, and rigid food-grade containers.",
  },
];

export const PERMISSION_CATALOG: PermissionMeta[] = [
  {
    key: "revenue",
    label: "Revenue information",
    description: "Annual turnover (₹655.78 lakh), 12-month sales trend, and June–July dip figures.",
    impactWhenHidden: "Lender cannot see revenue totals, monthly chart, or seasonality variance.",
    sensitivity: "Standard",
  },
  {
    key: "cashAndDebt",
    label: "Cash flow and debt",
    description: "Closing book cash (₹67.39L), supplier payables (₹35.12L), existing loan (₹14.80L), and 2.10x DSCR proxy.",
    impactWhenHidden: "Lender cannot verify liquidity buffer, payables, debt load, or repayment coverage.",
    sensitivity: "Standard",
  },
  {
    key: "receivables",
    label: "Receivables summary",
    description: "Total pending receivables (₹105.77L), ageing buckets, and top-3 customer concentration (47.92%).",
    impactWhenHidden: "Lender cannot inspect ageing quality, overdue buckets, or concentration risk.",
    sensitivity: "Elevated",
  },
  {
    key: "customerIdentities",
    label: "Customer identities",
    description: "Legal names and sectors of Shree Ganesh Polymers' 8 buyer accounts.",
    impactWhenHidden: "Buyer names stay masked as Account A–H across lender dashboards and AI answers.",
    sensitivity: "Confidential",
  },
  {
    key: "invoiceDetails",
    label: "Individual invoice details",
    description: "Invoice-level schedule (17 open invoices) including invoice IDs, due dates, and days overdue.",
    impactWhenHidden: "Lender sees only aggregated totals; individual invoices remain locked.",
    sensitivity: "Confidential",
  },
  {
    key: "productSales",
    label: "Product sales information",
    description: "Annual revenue split across 4 polymer product categories.",
    impactWhenHidden: "Lender cannot inspect end-market diversification across product lines.",
    sensitivity: "Elevated",
  },
];

export const DEFAULT_PERMISSIONS: Permissions = {
  revenue: true,
  cashAndDebt: true,
  receivables: true,
  customerIdentities: false,
  invoiceDetails: false,
  productSales: true,
};

export const RECOMMENDED_DOCUMENTS = [
  {
    id: "doc-1",
    name: "Last 12 months GST returns (GSTR-1 & GSTR-3B)",
    purpose: "Reconcile reported ₹655.78L book revenue against tax filings and verify June–July decline.",
    priority: "Mandatory",
  },
  {
    id: "doc-2",
    name: "12-month primary bank account statements",
    purpose: "Validate ₹67.39L closing book cash, actual customer collections, and cheque/ECS bounces.",
    priority: "Mandatory",
  },
  {
    id: "doc-3",
    name: "Existing loan sanction letter & repayment track",
    purpose: "Confirm EMI schedule, remaining tenure, and interest rate on the ₹14.80L debt balance.",
    priority: "Mandatory",
  },
  {
    id: "doc-4",
    name: "Proforma invoice & vendor quotation for moulding machine",
    purpose: "Verify ₹45L capex amount, machinery specs, warranty, and expected output capacity.",
    priority: "Mandatory",
  },
  {
    id: "doc-5",
    name: "Audited financials & ITR (last 2 financial years)",
    purpose: "Replace DSCR proxy with verified EBITDA, net profit margins, and tangible net worth.",
    priority: "Recommended",
  },
  {
    id: "doc-6",
    name: "Top 3 customer purchase orders / supply contracts",
    purpose: "Assess renewal durability given 47.92% top-three customer concentration.",
    priority: "Recommended",
  },
  {
    id: "doc-7",
    name: "Written note on June–July sales variance & 90+ day receivables",
    purpose: "Obtain management explanation for the 2-month dip and recovery status of ₹15.70L past 90 days.",
    priority: "Recommended",
  },
];

export const INITIAL_ACCESS_REQUESTS: AccessRequest[] = [
  {
    id: "req-init-1",
    permissionKey: "invoiceDetails",
    requestedBy: "Ms. Iyer (Credit Officer)",
    reason: "Needed to verify due-date trail on overdue 61–90 and 90+ day receivable buckets before final sanction.",
    requestedAt: "Today, 10:15 AM",
    status: "pending",
  },
];

export function calculateEmi(principalRupees: number, annualRatePct: number, tenureYears: number): number {
  const monthlyRate = annualRatePct / 12 / 100;
  const totalMonths = tenureYears * 12;
  if (totalMonths <= 0) return 0;
  if (monthlyRate === 0) return principalRupees / totalMonths;
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (principalRupees * monthlyRate * factor) / (factor - 1);
}

export function buildAuthorizedFinancialContext(
  role: UserRole,
  permissions: Permissions,
  loanParams?: LoanParams
): string {
  const isOwner = role === "owner";
  const allowRevenue = isOwner || permissions.revenue;
  const allowCashAndDebt = isOwner || permissions.cashAndDebt;
  const allowReceivables = isOwner || permissions.receivables;
  const allowIdentities = isOwner || permissions.customerIdentities;
  const allowInvoices = isOwner || permissions.invoiceDetails;
  const allowProductSales = isOwner || permissions.productSales;

  const lines: string[] = [];
  lines.push(`=== HORIZON AUTHORIZED DATA CONTEXT ===`);
  lines.push(`Active User Role: ${isOwner ? "Business Owner (Mr. Kulkarni, Shree Ganesh Polymers)" : "Lender Credit Officer (Ms. Iyer)"}`);
  lines.push(`Company: ${COMPANY_PROFILE.name}, Location: ${COMPANY_PROFILE.location}`);
  lines.push(`Industry: ${COMPANY_PROFILE.industry}`);
  lines.push(`Loan Request: ₹45.00 lakh for ${COMPANY_PROFILE.loanPurpose}`);
  lines.push(`Illustrative default loan terms: ₹45.00 lakh at 12.0% p.a. for 5 years -> EMI ₹1,00,100/month.`);
  if (loanParams) {
    const emi = Math.round(calculateEmi(loanParams.amountLakhs * 100000, loanParams.interestRatePct, loanParams.tenureYears));
    lines.push(`User's current calculator scenario: ₹${loanParams.amountLakhs.toFixed(2)} lakh at ${loanParams.interestRatePct.toFixed(1)}% for ${loanParams.tenureYears} years -> EMI ₹${emi.toLocaleString("en-IN")}/month.`);
  }
  lines.push(`Dataset Period: ${COMPANY_PROFILE.datasetPeriod}`);
  lines.push("");

  // Permission summary
  lines.push(`Current Lender Data-Sharing Permissions:`);
  for (const meta of PERMISSION_CATALOG) {
    lines.push(`- ${meta.label} (${meta.key}): ${permissions[meta.key] ? "AUTHORIZED" : "RESTRICTED"}`);
  }
  lines.push("");

  if (allowRevenue) {
    lines.push(`[REVENUE INFORMATION - AUTHORIZED]`);
    lines.push(`Annual Revenue: ₹${COMPANY_PROFILE.annualRevenueLakhs.toFixed(2)} lakh (monthly avg ₹${COMPANY_PROFILE.averageMonthlyRevenueLakhs.toFixed(2)} lakh).`);
    lines.push(`Monthly Revenue (₹ lakh):`);
    for (const m of MONTHLY_REVENUE) {
      lines.push(`  - ${m.month}: ₹${m.revenue.toFixed(2)} lakh`);
    }
    lines.push(`Observed June–July dip:`);
    lines.push(`  - May: ₹53.28L -> June: ₹46.77L (-12.2% vs May, -14.4% vs ₹54.65L monthly avg)`);
    lines.push(`  - July: ₹47.51L (+1.6% vs June, -13.1% vs monthly avg)`);
    lines.push(`  - Combined June–July: ₹94.28L (avg ₹47.14L/mo) vs remaining 10 months avg ₹56.15L/mo (-16.0%).`);
    lines.push(`  - IMPORTANT FACT: The sample accounting dataset does NOT specify why sales declined in June and July. Do NOT invent reasons like monsoon, shutdown, or client loss. State clearly that the cause is not recorded and only list objective verification questions to ask management.`);
    lines.push(`  - Recovery: Aug ₹54.14L, Sep ₹56.36L, Oct peak ₹61.50L, Nov ₹56.77L.`);
    lines.push("");
  } else {
    lines.push(`[REVENUE INFORMATION - RESTRICTED BY OWNER]`);
    lines.push(`DO NOT share, estimate, or hint at annual revenue, monthly sales numbers, or June–July dip figures. Explain that revenue sharing is currently disabled and suggest requesting access in Data Sharing.`);
    lines.push("");
  }

  if (allowCashAndDebt) {
    lines.push(`[CASH FLOW & DEBT - AUTHORIZED]`);
    lines.push(`Closing Book Cash: ₹${COMPANY_PROFILE.closingBookCashLakhs.toFixed(2)} lakh`);
    lines.push(`Supplier Payables: ₹${COMPANY_PROFILE.supplierPayablesLakhs.toFixed(2)} lakh`);
    lines.push(`Existing Loan Balance: ₹${COMPANY_PROFILE.existingLoanBalanceLakhs.toFixed(2)} lakh`);
    lines.push(`Historical Debt-Service Coverage Ratio (DSCR) proxy with proposed ₹45L loan: ${COMPANY_PROFILE.dscrProxyWithNewLoan.toFixed(2)}x (note: proxy derived from historical dataset, pending audited financials & tax returns).`);
    lines.push(`Net book cash after supplier payables (if payables settled immediately): ₹${(COMPANY_PROFILE.closingBookCashLakhs - COMPANY_PROFILE.supplierPayablesLakhs).toFixed(2)} lakh.`);
    lines.push("");
  } else {
    lines.push(`[CASH FLOW & DEBT - RESTRICTED BY OWNER]`);
    lines.push(`DO NOT share, estimate, or hint at closing cash, supplier payables, existing debt balance, or DSCR. Explain that cash flow & debt sharing is currently disabled.`);
    lines.push("");
  }

  if (allowReceivables) {
    lines.push(`[RECEIVABLES & CONCENTRATION - AUTHORIZED]`);
    lines.push(`Total Outstanding Receivables: ₹${COMPANY_PROFILE.outstandingReceivablesLakhs.toFixed(2)} lakh`);
    lines.push(`Top 3 Customer Concentration: ${COMPANY_PROFILE.topThreeConcentrationPct.toFixed(2)}% (illustrative top 3 sum = ₹314.25L of ₹655.78L revenue)`);
    lines.push(`Receivables Ageing Buckets (reconciled illustrative breakdown):`);
    for (const b of AGEING_BUCKETS) {
      lines.push(`  - ${b.bucket}: ₹${b.amount.toFixed(2)} lakh (${b.pct.toFixed(1)}% - ${b.riskLabel})`);
    }
    lines.push(`Total past 60 days (61–90 + 90+): ₹39.25 lakh (37.1% of receivables).`);
    lines.push(`Customer-wise pending balances (${allowIdentities ? "REAL NAMES AUTHORIZED" : "MASKED IDENTITIES - DO NOT REVEAL REAL NAMES"}):`);
    for (const c of CUSTOMER_ACCOUNTS) {
      const displayName = allowIdentities ? c.name : c.codeName;
      lines.push(
        `  - ${displayName}${allowIdentities ? ` (${c.sector})` : ""}: Pending ₹${c.pendingReceivable.toFixed(2)}L | 61–90d ₹${c.bucket61to90.toFixed(2)}L | 90+d ₹${c.bucket90Plus.toFixed(2)}L | Max ${c.maxDaysOverdue}d | Priority: ${c.priority} | Top3: ${c.isTopThree ? "Yes" : "No"}`
      );
    }
    lines.push("");
  } else {
    lines.push(`[RECEIVABLES & CONCENTRATION - RESTRICTED BY OWNER]`);
    lines.push(`DO NOT share total receivables, ageing buckets, customer balances, or concentration percentages. Explain that receivables sharing is currently disabled.`);
    lines.push("");
  }

  if (allowInvoices && allowReceivables) {
    lines.push(`[INDIVIDUAL INVOICE DETAILS - AUTHORIZED]`);
    for (const inv of INVOICE_RECORDS) {
      const who = allowIdentities ? inv.customerName : inv.customerCode;
      lines.push(`  - ${inv.id} | ${who} | ₹${inv.amount.toFixed(2)}L | ${inv.daysOutstanding} days | Due ${inv.dueDate} | ${inv.status}`);
    }
    lines.push("");
  } else {
    lines.push(`[INDIVIDUAL INVOICE DETAILS - RESTRICTED]`);
    lines.push(`DO NOT disclose invoice IDs, issue dates, or due dates.${!allowReceivables ? " Receivables are also restricted." : " Individual invoice details are disabled by owner."}`);
    lines.push("");
  }

  if (allowProductSales) {
    lines.push(`[PRODUCT SALES MIX - AUTHORIZED]`);
    for (const p of PRODUCT_LINES) {
      lines.push(`  - ${p.name}: ₹${p.annualRevenue.toFixed(2)} lakh (${p.sharePct.toFixed(2)}%)`);
    }
    lines.push("");
  } else {
    lines.push(`[PRODUCT SALES MIX - RESTRICTED BY OWNER]`);
    lines.push(`DO NOT disclose product category sales mix or revenue percentages by product line.`);
    lines.push("");
  }

  lines.push(`Note for credit officer questions: Recommend requesting audited FY financials, 12-month GSTR-1/3B, 12-month bank statements, existing loan sanction letter, machine vendor proforma invoice, top-3 customer POs, and written clarification on the June–July dip & 90+ day receivables.`);
  return lines.join("\n");
}
