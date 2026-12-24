import { useMemo, useState } from "react";
import { Search, Lock, ShieldCheck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AGEING_BUCKETS,
  COMPANY_PROFILE,
  CUSTOMER_ACCOUNTS,
  INVOICE_RECORDS,
} from "../data/financialData";
import type { AccessRequest, PermissionKey, Permissions, UserRole } from "../data/financialData";
import { formatLakhs } from "../utils/formatters";
import { RestrictedCard } from "./RestrictedCard";

interface ReceivablesPanelProps {
  role: UserRole;
  permissions: Permissions;
  accessRequests: AccessRequest[];
  onRequestAccess: (key: PermissionKey, reason?: string) => void;
}

export function ReceivablesPanel({
  role,
  permissions,
  accessRequests,
  onRequestAccess,
}: ReceivablesPanelProps) {
  const [subView, setSubView] = useState<"customers" | "invoices">("customers");
  const [priorityFilter, setPriorityFilter] = useState<"All" | "High" | "Medium" | "Low">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [bucketFilter, setBucketFilter] = useState<"All" | "0-30" | "31-60" | "61-90" | "90+">("All");

  const canViewReceivables = role === "owner" || permissions.receivables;
  const canViewIdentities = role === "owner" || permissions.customerIdentities;
  const canViewInvoices = role === "owner" || permissions.invoiceDetails;

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CUSTOMER_ACCOUNTS.filter((c) => {
      if (priorityFilter !== "All" && c.priority !== priorityFilter) return false;
      if (!q) return true;
      const label = canViewIdentities ? `${c.name} ${c.sector}` : c.codeName;
      return label.toLowerCase().includes(q);
    }).sort((a, b) => {
      // Highest overdue risk first for collection priority
      const weight = { High: 0, Medium: 1, Low: 2 };
      if (weight[a.priority] !== weight[b.priority]) return weight[a.priority] - weight[b.priority];
      return b.pendingReceivable - a.pendingReceivable;
    });
  }, [priorityFilter, searchQuery, canViewIdentities]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INVOICE_RECORDS.filter((inv) => {
      if (bucketFilter !== "All" && inv.bucket !== bucketFilter) return false;
      if (!q) return true;
      const label = canViewIdentities ? `${inv.id} ${inv.customerName} ${inv.productCategory}` : `${inv.id} ${inv.customerCode}`;
      return label.toLowerCase().includes(q);
    });
  }, [bucketFilter, searchQuery, canViewIdentities]);

  if (!canViewReceivables) {
    return (
      <RestrictedCard
        permissionKey="receivables"
        title="Receivables, Ageing & Concentration Restricted"
        accessRequests={accessRequests}
        onRequestAccess={onRequestAccess}
      />
    );
  }

  const past60Days = AGEING_BUCKETS[2].amount + AGEING_BUCKETS[3].amount;
  const past60Pct = (past60Days / COMPANY_PROFILE.outstandingReceivablesLakhs) * 100;
  const topThreeCustomers = CUSTOMER_ACCOUNTS.filter((c) => c.isTopThree);

  return (
    <div className="space-y-6">
      {/* Ageing & Concentration Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Ageing Analysis */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-navy-900">
                Receivables Ageing Analysis
              </h2>
              <p className="text-xs text-slate-500">
                Illustrative breakdown reconciled to ₹105.77 L total · ₹{past60Days.toFixed(2)} L ({past60Pct.toFixed(1)}%) past 60 days
              </p>
            </div>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={AGEING_BUCKETS} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="bucket"
                  tick={{ fill: "#475569", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  cursor={{ fill: "#f1f5f9" }}
                  formatter={(v: unknown) => [formatLakhs(Number(v)), "Pending"]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={56}>
                  {AGEING_BUCKETS.map((b) => (
                    <Cell key={b.bucket} fill={b.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
            {AGEING_BUCKETS.map((b) => (
              <div key={b.bucket} className="space-y-0.5">
                <p className="text-slate-500">
                  {b.bucket} · <span className="text-slate-700 font-medium">{b.riskLabel}</span>
                </p>
                <p className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                  {formatLakhs(b.amount)}
                </p>
                <p className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {b.pct.toFixed(1)}% share
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Top 3 Customer Concentration */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-navy-900">
              Top 3 Customer Concentration
            </h2>
            <p className="font-mono text-3xl font-semibold text-navy-900 tabular-nums">
              {COMPANY_PROFILE.topThreeConcentrationPct.toFixed(2)}%
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Almost half of annual revenue comes from three key buyers (₹314.25 L of ₹655.78 L in
              illustrative ledger allocation). High concentration warrants monitoring contract
              renewal risk.
            </p>
          </div>

          <div className="space-y-3.5 pt-4 border-t border-slate-100">
            {topThreeCustomers.map((c) => (
              <div key={c.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800 truncate">
                    {canViewIdentities ? c.name : c.codeName}
                  </span>
                  <span className="font-mono font-semibold text-navy-900 tabular-nums shrink-0">
                    {c.revenueSharePct.toFixed(2)}%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-navy-900 rounded-full"
                    style={{ width: `${(c.revenueSharePct / 25) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="pt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
              <span>Remaining 5 accounts</span>
              <span className="font-mono tabular-nums font-medium text-slate-700">
                {(100 - COMPANY_PROFILE.topThreeConcentrationPct).toFixed(2)}%
              </span>
            </div>
          </div>

          {role === "lender" && !canViewIdentities && (
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Buyer names masked by owner
              </span>
              <button
                type="button"
                onClick={() =>
                  onRequestAccess(
                    "customerIdentities",
                    "Requested by Ms. Iyer to evaluate top-3 buyer creditworthiness and renewal durability."
                  )
                }
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-2 cursor-pointer whitespace-nowrap"
              >
                Request names
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Customer Ledger & Individual Invoices Tabs */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-navy-900">
              {subView === "customers"
                ? role === "owner"
                  ? "Customer-Wise Pending Payments & Collection Priority"
                  : "Receivables by Customer Account"
                : "Individual Open Invoices (17 records)"}
            </h2>
            <p className="text-xs text-slate-500">
              Illustrative ledger reconciled to ₹105.77 L total
              {role === "lender" && !canViewIdentities && " · Identities masked (Account A–H)"}
              {role === "owner" && canViewIdentities && " · Real buyer names shown to owner"}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setSubView("customers")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                subView === "customers"
                  ? "bg-white text-navy-900 shadow-xs"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              Customer Balances
            </button>
            <button
              type="button"
              onClick={() => setSubView("invoices")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                subView === "invoices"
                  ? "bg-white text-navy-900 shadow-xs"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              {role === "lender" && !canViewInvoices && (
                <Lock className="w-3 h-3 text-slate-400" aria-hidden="true" />
              )}
              Individual Invoices
            </button>
          </div>
        </div>

        {subView === "invoices" && !canViewInvoices ? (
          <RestrictedCard
            permissionKey="invoiceDetails"
            title="Individual Invoice Details Restricted"
            accessRequests={accessRequests}
            onRequestAccess={onRequestAccess}
            compact
          />
        ) : (
          <>
            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative max-w-xs w-full">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={subView === "customers" ? "Search account..." : "Search invoice ID or account..."}
                  className="w-full pl-9 pr-3 py-2 text-xs text-slate-800 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>

              {subView === "customers" ? (
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto">
                  {(["All", "High", "Medium", "Low"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriorityFilter(level)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        priorityFilter === level
                          ? "bg-white text-navy-900 shadow-xs"
                          : "text-slate-600 hover:text-navy-900"
                      }`}
                    >
                      {level === "All" ? "All Priorities" : `${level} Priority`}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto">
                  {(["All", "90+", "61-90", "31-60", "0-30"] as const).map((bucket) => (
                    <button
                      key={bucket}
                      type="button"
                      onClick={() => setBucketFilter(bucket)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        bucketFilter === bucket
                          ? "bg-white text-navy-900 shadow-xs"
                          : "text-slate-600 hover:text-navy-900"
                      }`}
                    >
                      {bucket === "All" ? "All Buckets" : `${bucket}d`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Tables */}
            {subView === "customers" ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                      <th className="py-2.5 pr-4">Account</th>
                      <th className="py-2.5 px-3 text-right">Pending</th>
                      <th className="py-2.5 px-3 text-right">61–90d</th>
                      <th className="py-2.5 px-3 text-right">90+d</th>
                      <th className="py-2.5 px-3 text-right">Oldest</th>
                      <th className="py-2.5 px-3">Priority</th>
                      <th className="py-2.5 pl-3">
                        {role === "owner" ? "Collection Recommendation" : "Credit Assessment Note"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredCustomers.map((c) => {
                      const priorityTextClass =
                        c.priority === "High"
                          ? "text-rose-700 font-semibold"
                          : c.priority === "Medium"
                          ? "text-amber-700 font-semibold"
                          : "text-emerald-700 font-medium";
                      return (
                        <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 pr-4">
                            <p className="font-medium text-navy-900">
                              {canViewIdentities ? c.name : c.codeName}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {canViewIdentities ? c.sector : "Identity masked"}
                              {c.isTopThree ? " · Top 3 buyer" : ""}
                            </p>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-semibold text-navy-900 tabular-nums">
                            {formatLakhs(c.pendingReceivable)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-amber-700 tabular-nums">
                            {c.bucket61to90 > 0 ? formatLakhs(c.bucket61to90) : "—"}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-rose-700 font-medium tabular-nums">
                            {c.bucket90Plus > 0 ? formatLakhs(c.bucket90Plus) : "—"}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-slate-600 tabular-nums">
                            {c.maxDaysOverdue}d
                          </td>
                          <td className={`py-3 px-3 whitespace-nowrap ${priorityTextClass}`}>
                            {c.priority}
                          </td>
                          <td className="py-3 pl-3 text-slate-600 leading-relaxed max-w-xs">
                            {c.recommendedAction}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredCustomers.length === 0 && (
                  <p className="py-8 text-center text-xs text-slate-500">
                    No customer accounts match the selected filter.
                  </p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[740px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                      <th className="py-2.5 pr-4">Invoice ID</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Due Date</th>
                      <th className="py-2.5 px-3 text-right">Age (Days)</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 pl-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredInvoices.map((inv) => {
                      const statusClass =
                        inv.status === "Severely Overdue"
                          ? "text-rose-700 font-semibold"
                          : inv.status === "Overdue"
                          ? "text-amber-700 font-semibold"
                          : inv.status === "Due Soon"
                          ? "text-navy-700 font-medium"
                          : "text-emerald-700 font-medium";
                      return (
                        <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 pr-4 font-mono font-medium text-navy-900">
                            {inv.id}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">
                            {canViewIdentities ? inv.customerName : inv.customerCode}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                            {inv.dueDate}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                            {inv.daysOutstanding}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-navy-900 tabular-nums">
                            {formatLakhs(inv.amount)}
                          </td>
                          <td className={`py-2.5 pl-3 whitespace-nowrap ${statusClass}`}>
                            {inv.status}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredInvoices.length === 0 && (
                  <p className="py-8 text-center text-xs text-slate-500">
                    No invoices match your search criteria.
                  </p>
                )}
              </div>
            )}

            {role === "owner" && (
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>
                  Lender visibility: Buyer names are{" "}
                  <strong className="text-slate-800">
                    {permissions.customerIdentities ? "shared" : "masked"}
                  </strong>{" "}
                  and individual invoices are{" "}
                  <strong className="text-slate-800">
                    {permissions.invoiceDetails ? "shared" : "hidden"}
                  </strong>
                  . Manage permissions anytime in Smart Data Sharing.
                </span>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
