import { ArrowRight, CheckCircle2, AlertTriangle, XCircle, Clock } from "lucide-react";
import {
  COMPANY_PROFILE,
  CUSTOMER_ACCOUNTS,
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

interface OwnerDashboardProps {
  permissions: Permissions;
  loanParams: LoanParams;
  accessRequests: AccessRequest[];
  decisionStatus: DecisionStatus;
  decisionNote: string;
  onNavigate: (tab: string) => void;
  onRequestAccess: (key: PermissionKey, reason?: string) => void;
}

export function OwnerDashboard({
  permissions,
  loanParams,
  accessRequests,
  decisionStatus,
  decisionNote,
  onNavigate,
  onRequestAccess,
}: OwnerDashboardProps) {
  const pendingRequests = accessRequests.filter((r) => r.status === "pending");
  const topPriorityAccounts = CUSTOMER_ACCOUNTS.filter((c) => c.priority === "High");
  const liveEmi = Math.round(
    calculateEmi(loanParams.amountLakhs * 100000, loanParams.interestRatePct, loanParams.tenureYears)
  );

  const decisionConfig = {
    pending: {
      label: "Under Review",
      detail: "Ms. Iyer is currently evaluating your ₹45 lakh machinery loan application.",
      icon: Clock,
      textClass: "text-navy-900",
      borderClass: "border-slate-200 bg-white",
    },
    approved: {
      label: "Approved",
      detail: decisionNote || "Your ₹45 lakh term loan has been approved by the credit committee.",
      icon: CheckCircle2,
      textClass: "text-emerald-700",
      borderClass: "border-emerald-200 bg-emerald-50/50",
    },
    conditional: {
      label: "Conditional Approval",
      detail:
        decisionNote ||
        "Approved in principle pending verification of GST returns, bank statements, and overdue receivables note.",
      icon: AlertTriangle,
      textClass: "text-amber-800",
      borderClass: "border-amber-200 bg-amber-50/50",
    },
    rejected: {
      label: "Declined",
      detail: decisionNote || "Application could not be approved under current underwriting parameters.",
      icon: XCircle,
      textClass: "text-rose-700",
      borderClass: "border-rose-200 bg-rose-50/50",
    },
  }[decisionStatus];

  const DecisionIcon = decisionConfig.icon;

  return (
    <div className="space-y-6">
      {/* Live Action Alert if Lender requested access */}
      {pendingRequests.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-navy-900">
              {pendingRequests.length} pending data access{" "}
              {pendingRequests.length === 1 ? "request" : "requests"} from Ms. Iyer
            </p>
            <p className="text-xs text-amber-900/80">
              Review and approve or decline before sharing additional financial records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("sharing")}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Review Requests
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Loan Application & Facility Context Banner */}
      <section className={`border rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch ${decisionConfig.borderClass}`}>
        <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{COMPANY_PROFILE.name}</span>
              <span aria-hidden="true">·</span>
              <span>{COMPANY_PROFILE.location}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{COMPANY_PROFILE.applicationRef}</span>
            </div>
            <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
              ₹45.00 Lakh Moulding Machine Loan
            </h1>
            <div className="flex items-start gap-2 pt-1">
              <DecisionIcon className={`w-4 h-4 mt-0.5 shrink-0 ${decisionConfig.textClass}`} aria-hidden="true" />
              <div className="text-xs leading-relaxed">
                <span className={`font-semibold ${decisionConfig.textClass}`}>
                  Status: {decisionConfig.label}
                </span>
                <span className="text-slate-600"> — {decisionConfig.detail}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 border-t border-slate-200/70 text-xs">
            <div>
              <p className="text-slate-500">Current Scenario EMI</p>
              <p className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                {formatRupees(liveEmi)} / mo
              </p>
            </div>
            <div>
              <p className="text-slate-500">Historical DSCR Proxy</p>
              <p className="font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                {COMPANY_PROFILE.dscrProxyWithNewLoan.toFixed(2)}x
              </p>
            </div>
            <div>
              <p className="text-slate-500">Terms Modeled</p>
              <p className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                {loanParams.interestRatePct.toFixed(1)}% · {loanParams.tenureYears} yrs
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("calculator")}
              className="ml-auto text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              Adjust EMI Calculator
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 relative min-h-[180px] bg-navy-900 overflow-hidden">
          <img
            src="/src/assets/images/moulding_machine_facility_1798119854365.jpg"
            alt="Modern automated plastic injection moulding machine inside a clean industrial facility"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/20 to-transparent flex items-end p-4">
            <p className="text-xs font-medium text-white">
              Target Equipment · High-tonnage injection moulding unit
            </p>
          </div>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Annual Revenue"
          value={formatLakhs(COMPANY_PROFILE.annualRevenueLakhs)}
          subtext={`Avg ${formatLakhs(COMPANY_PROFILE.averageMonthlyRevenueLakhs)}/mo · Dec–Nov`}
        />
        <MetricCard
          label="Closing Book Cash"
          value={formatLakhs(COMPANY_PROFILE.closingBookCashLakhs)}
          subtext={`Payables: ${formatLakhs(COMPANY_PROFILE.supplierPayablesLakhs)}`}
          tone="positive"
        />
        <MetricCard
          label="Outstanding Receivables"
          value={formatLakhs(COMPANY_PROFILE.outstandingReceivablesLakhs)}
          subtext="₹39.25 L (37.1%) past 60 days"
          tone="warning"
        />
        <MetricCard
          label="Existing Loan Balance"
          value={formatLakhs(COMPANY_PROFILE.existingLoanBalanceLakhs)}
          subtext="New request: ₹45.00 L term loan"
        />
      </section>

      {/* Monthly Revenue Chart + June-July Decline Analysis */}
      <RevenueCharts
        role="owner"
        permissions={permissions}
        accessRequests={accessRequests}
        onRequestAccess={onRequestAccess}
        showProductMix={false}
      />

      {/* Collection Priority Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-navy-900">
              Top Collection Priorities
            </h2>
            <p className="text-xs text-slate-500">
              Illustrative accounts requiring immediate follow-up to improve cash before taking new debt
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("receivables")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap"
          >
            View all 8 accounts &amp; ageing
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {topPriorityAccounts.map((acc) => (
            <div
              key={acc.id}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-0.5 max-w-xl">
                <p className="text-sm font-medium text-navy-900">
                  {acc.name}
                  <span className="text-xs font-normal text-slate-500">
                    {" "}
                    · {acc.sector} · Max {acc.maxDaysOverdue} days overdue
                  </span>
                </p>
                <p className="text-slate-600">{acc.recommendedAction}</p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                  {formatLakhs(acc.pendingReceivable)}
                </p>
                <p className="font-mono text-[11px] text-rose-700 tabular-nums">
                  {formatLakhs(acc.bucket61to90 + acc.bucket90Plus)} past 60d
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
