import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Lock,
  Square,
  CheckSquare,
} from "lucide-react";
import {
  COMPANY_PROFILE,
  RECOMMENDED_DOCUMENTS,
  calculateEmi,
} from "../data/financialData";
import type {
  AccessRequest,
  DecisionStatus,
  LoanParams,
  PermissionKey,
  Permissions,
} from "../data/financialData";
import { formatLakhs, formatRupees } from "../utils/formatters";
import { MetricCard } from "./MetricCard";
import { RevenueCharts } from "./RevenueCharts";
import { RestrictedCard } from "./RestrictedCard";

interface LenderDashboardProps {
  permissions: Permissions;
  loanParams: LoanParams;
  accessRequests: AccessRequest[];
  decisionStatus: DecisionStatus;
  decisionNote: string;
  checkedDocIds: string[];
  onToggleDoc: (docId: string) => void;
  onSetDecision: (status: DecisionStatus, note: string) => void;
  onRequestAccess: (key: PermissionKey, reason?: string) => void;
  onNavigate: (tab: string) => void;
}

export function LenderDashboard({
  permissions,
  loanParams,
  accessRequests,
  decisionStatus,
  decisionNote,
  checkedDocIds,
  onToggleDoc,
  onSetDecision,
  onRequestAccess,
  onNavigate,
}: LenderDashboardProps) {
  const [noteDraft, setNoteDraft] = useState(decisionNote);
  const [activeDecisionConfirm, setActiveDecisionConfirm] = useState<DecisionStatus | null>(null);

  const canViewRevenue = permissions.revenue;
  const canViewCashDebt = permissions.cashAndDebt;
  const canViewReceivables = permissions.receivables;

  const emiDefault = Math.round(
    calculateEmi(loanParams.amountLakhs * 100000, loanParams.interestRatePct, loanParams.tenureYears)
  );

  const commitDecision = (status: DecisionStatus) => {
    const defaultNotes: Record<DecisionStatus, string> = {
      approved: "Approved ₹45.00 lakh machinery term loan subject to standard legal execution.",
      conditional:
        "Conditional approval subject to 12-month GSTR-1/3B reconciliation, bank statements, and written note on June–July dip & 90+ day receivables.",
      rejected: "Application declined due to unverified profitability metrics and overdue receivable concentration.",
      pending: "",
    };
    const finalNote = noteDraft.trim() || defaultNotes[status];
    onSetDecision(status, finalNote);
    setNoteDraft(finalNote);
    setActiveDecisionConfirm(null);
  };

  const riskIndicators = [
    {
      factor: "Debt-Service Capacity",
      level: canViewCashDebt ? "Low Risk" : "Unverified",
      tone: canViewCashDebt ? "text-emerald-700" : "text-slate-500",
      note: canViewCashDebt
        ? "2.10x historical DSCR proxy with new ₹45L loan; confirm against audited EBITDA."
        : "Cash flow & debt access is currently restricted by the borrower.",
    },
    {
      factor: "Liquidity Buffer",
      level: canViewCashDebt ? "Low Risk" : "Unverified",
      tone: canViewCashDebt ? "text-emerald-700" : "text-slate-500",
      note: canViewCashDebt
        ? "₹67.39L closing book cash exceeds ₹35.12L payables and ₹14.80L existing debt."
        : "Requires cash flow & debt access plus bank statement verification.",
    },
    {
      factor: "Customer Concentration",
      level: canViewReceivables ? "Moderate Risk" : "Unverified",
      tone: canViewReceivables ? "text-amber-700" : "text-slate-500",
      note: canViewReceivables
        ? "Top 3 accounts represent 47.92% share — loss of one major buyer impacts revenue meaningfully."
        : "Receivables summary is restricted by the borrower.",
    },
    {
      factor: "Receivables Ageing",
      level: canViewReceivables ? "Moderate–High" : "Unverified",
      tone: canViewReceivables ? "text-rose-700" : "text-slate-500",
      note: canViewReceivables
        ? "₹39.25L (37.1%) aged over 60 days in illustrative ledger (₹15.70L past 90 days)."
        : "Receivables summary is restricted by the borrower.",
    },
    {
      factor: "Revenue Volatility (Jun–Jul)",
      level: canViewRevenue ? "Moderate Risk" : "Unverified",
      tone: canViewRevenue ? "text-amber-700" : "text-slate-500",
      note: canViewRevenue
        ? "Two-month drop to ₹46.77L–₹47.51L before rebounding to ₹61.50L in Oct. Cause not recorded in dataset."
        : "Revenue sharing is currently restricted by the borrower.",
    },
    {
      factor: "Audit & Verification Gap",
      level: "Action Needed",
      tone: "text-amber-700",
      note: "Sample accounting figures only. Require GST filings, audited financials, and bank statements prior to disbursal.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Borrower Profile & Loan Decision Hero */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{COMPANY_PROFILE.applicationRef}</span>
              <span aria-hidden="true">·</span>
              <span>{COMPANY_PROFILE.location}</span>
              <span aria-hidden="true">·</span>
              <span>Borrower: {COMPANY_PROFILE.ownerName}</span>
            </div>
            <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
              {COMPANY_PROFILE.name} — ₹45.00 L Request
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              {COMPANY_PROFILE.industry}. Purpose: {COMPANY_PROFILE.loanPurpose}.
              Modeled EMI: <strong className="font-mono text-navy-900">{formatRupees(emiDefault)}/mo</strong>{" "}
              ({loanParams.interestRatePct.toFixed(1)}% · {loanParams.tenureYears} yrs, illustrative).
            </p>
          </div>

          {/* Credit Decision Controls */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs">
                <span className="text-slate-500">Current Decision: </span>
                <span
                  className={`font-semibold capitalize ${
                    decisionStatus === "approved"
                      ? "text-emerald-700"
                      : decisionStatus === "conditional"
                      ? "text-amber-700"
                      : decisionStatus === "rejected"
                      ? "text-rose-700"
                      : "text-navy-900"
                  }`}
                >
                  {decisionStatus === "conditional" ? "Conditional Approval" : decisionStatus}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveDecisionConfirm("approved")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    decisionStatus === "approved"
                      ? "bg-emerald-700 text-white"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDecisionConfirm("conditional")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    decisionStatus === "conditional"
                      ? "bg-amber-600 text-white border-amber-600"
                      : "bg-white text-amber-800 border-amber-300 hover:bg-amber-50"
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  Conditional Approval
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDecisionConfirm("rejected")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    decisionStatus === "rejected"
                      ? "bg-rose-700 text-white border-rose-700"
                      : "bg-white text-rose-700 border-rose-300 hover:bg-rose-50"
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Reject
                </button>
              </div>
            </div>

            {activeDecisionConfirm && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-xs font-semibold text-navy-900">
                  Confirm{" "}
                  {activeDecisionConfirm === "conditional"
                    ? "Conditional Approval"
                    : activeDecisionConfirm === "approved"
                    ? "Approval"
                    : "Rejection"}{" "}
                  (visible immediately on Mr. Kulkarni&apos;s dashboard)
                </p>
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Optional credit officer remarks or conditions..."
                  className="w-full px-3 py-2 text-xs text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => commitDecision(activeDecisionConfirm)}
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-navy-900 rounded-lg hover:bg-navy-800 cursor-pointer"
                  >
                    Save Decision
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDecisionConfirm(null)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {decisionNote && !activeDecisionConfirm && (
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3.5 py-2.5">
                <strong className="text-slate-800">Officer note:</strong> {decisionNote}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 relative min-h-[190px] bg-navy-900">
          <img
            src="/src/assets/images/moulding_machine_facility_1798119854365.jpg"
            alt="Precision plastic injection moulding equipment proposed for financing"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/25 to-transparent flex flex-col justify-end p-4 text-white">
            <p className="text-[11px] text-white/80">Capex Collateral Asset</p>
            <p className="text-xs font-medium">Automated Injection Moulding Machine</p>
          </div>
        </div>
      </section>

      {/* Permission-Aware KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {canViewRevenue ? (
          <MetricCard
            label="Annual Revenue"
            value={formatLakhs(COMPANY_PROFILE.annualRevenueLakhs)}
            subtext="Avg ₹54.65 L/mo · Jun–Jul dip"
          />
        ) : (
          <RestrictedCard
            permissionKey="revenue"
            title="Revenue Restricted"
            accessRequests={accessRequests}
            onRequestAccess={onRequestAccess}
            compact
          />
        )}

        {canViewCashDebt ? (
          <MetricCard
            label="DSCR Proxy (with New Loan)"
            value={`${COMPANY_PROFILE.dscrProxyWithNewLoan.toFixed(2)}x`}
            subtext="Historical proxy · Verify audited FY"
            tone="positive"
          />
        ) : (
          <RestrictedCard
            permissionKey="cashAndDebt"
            title="DSCR & Debt Restricted"
            accessRequests={accessRequests}
            onRequestAccess={onRequestAccess}
            compact
          />
        )}

        {canViewCashDebt ? (
          <MetricCard
            label="Cash vs. Existing Debt"
            value={formatLakhs(COMPANY_PROFILE.closingBookCashLakhs)}
            subtext={`Existing debt: ₹${COMPANY_PROFILE.existingLoanBalanceLakhs.toFixed(2)} L · Payables: ₹${COMPANY_PROFILE.supplierPayablesLakhs.toFixed(2)} L`}
          />
        ) : (
          <MetricCard
            label="Cash & Existing Debt"
            value="Locked"
            subtext="Enable Cash flow & debt sharing"
            action={<Lock className="w-4 h-4 text-slate-400" aria-hidden="true" />}
          />
        )}

        {canViewReceivables ? (
          <MetricCard
            label="Top 3 Concentration"
            value={`${COMPANY_PROFILE.topThreeConcentrationPct.toFixed(2)}%`}
            subtext="Outstanding receivables: ₹105.77 L"
            tone="warning"
          />
        ) : (
          <RestrictedCard
            permissionKey="receivables"
            title="Concentration Restricted"
            accessRequests={accessRequests}
            onRequestAccess={onRequestAccess}
            compact
          />
        )}
      </section>

      {/* Revenue Trends & Product Mix */}
      <RevenueCharts
        role="lender"
        permissions={permissions}
        accessRequests={accessRequests}
        onRequestAccess={onRequestAccess}
        showProductMix
      />

      {/* Risk Assessment + Additional Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                Financial Risk Assessment
              </h2>
              <p className="text-xs text-slate-500">Qualitative credit evaluation across 6 dimensions</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("receivables")}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap cursor-pointer"
            >
              Inspect ageing
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {riskIndicators.map((r) => (
              <div key={r.factor} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-navy-900">{r.factor}</span>
                  <span className={`font-medium whitespace-nowrap ${r.tone}`}>{r.level}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                Recommended Additional Documents
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {checkedDocIds.length}/{RECOMMENDED_DOCUMENTS.length} marked requested/received
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("sharing")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-emerald-700 cursor-pointer whitespace-nowrap"
            >
              Data Sharing
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {RECOMMENDED_DOCUMENTS.map((doc) => {
              const checked = checkedDocIds.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onToggleDoc(doc.id)}
                  className="w-full text-left py-3 first:pt-0 last:pb-0 flex items-start gap-3 hover:bg-slate-50/70 transition-colors cursor-pointer rounded-md px-1 -mx-1"
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" aria-hidden="true" />
                  )}
                  <div className="space-y-0.5 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          checked ? "text-slate-500 line-through" : "text-navy-900"
                        }`}
                      >
                        {doc.name}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          doc.priority === "Mandatory" ? "text-rose-700" : "text-slate-500"
                        }`}
                      >
                        {doc.priority}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{doc.purpose}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
