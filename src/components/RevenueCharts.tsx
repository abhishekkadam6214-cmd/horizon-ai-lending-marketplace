import { AlertTriangle } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COMPANY_PROFILE, MONTHLY_REVENUE, PRODUCT_LINES } from "../data/financialData";
import type { AccessRequest, PermissionKey, Permissions, UserRole } from "../data/financialData";
import { formatLakhs } from "../utils/formatters";
import { RestrictedCard } from "./RestrictedCard";

interface RevenueChartsProps {
  role: UserRole;
  permissions: Permissions;
  accessRequests: AccessRequest[];
  onRequestAccess: (key: PermissionKey, reason?: string) => void;
  showProductMix?: boolean;
}

export function RevenueCharts({
  role,
  permissions,
  accessRequests,
  onRequestAccess,
  showProductMix = true,
}: RevenueChartsProps) {
  const canViewRevenue = role === "owner" || permissions.revenue;
  const canViewProducts = role === "owner" || permissions.productSales;

  return (
    <div className="space-y-6">
      {/* Monthly Revenue Chart */}
      {!canViewRevenue ? (
        <RestrictedCard
          permissionKey="revenue"
          title="Revenue Trend & Sales Decline Analysis Restricted"
          accessRequests={accessRequests}
          onRequestAccess={onRequestAccess}
        />
      ) : (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-navy-900">
                Monthly Revenue Trend (₹ Lakh)
              </h2>
              <p className="text-xs text-slate-500">
                {COMPANY_PROFILE.datasetPeriod} · Total annual revenue ₹655.78 L · Average ₹54.65 L/month
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-navy-900" />
                Regular months
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
                June–July dip
              </span>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={MONTHLY_REVENUE}
                margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="shortMonth"
                  tick={{ fill: "#475569", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[35, 68]}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  cursor={{ fill: "#f1f5f9" }}
                  formatter={(value: unknown) => [formatLakhs(Number(value)), "Revenue"]}
                  labelFormatter={(label) => {
                    const found = MONTHLY_REVENUE.find((m) => m.shortMonth === label);
                    return found ? `${found.month} Revenue` : String(label);
                  }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.06)",
                    fontSize: "12px",
                  }}
                />
                <ReferenceLine
                  y={COMPANY_PROFILE.averageMonthlyRevenueLakhs}
                  stroke="#059669"
                  strokeDasharray="4 4"
                  label={{
                    value: "Avg ₹54.65L",
                    position: "insideTopRight",
                    fill: "#047857",
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]} maxBarSize={38}>
                  {MONTHLY_REVENUE.map((entry) => (
                    <Cell
                      key={entry.month}
                      fill={entry.isDipPeriod ? "#d97706" : "#0b1f3a"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sales Decline Analysis - Honest & Data-Grounded */}
          <div className="pt-5 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-2">
              <div className="flex items-center gap-2 text-amber-800">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-navy-900">
                  June–July Sales Decline Analysis
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Revenue dipped in June (₹46.77 L) and July (₹47.51 L) before rebounding cleanly to
                ₹54.14 L in August and reaching a yearly peak of ₹61.50 L in October.
              </p>
              <p className="text-[11px] font-medium text-slate-500 pt-1">
                Transparency note: The underlying accounting dataset does not record the cause of
                this dip. No unverified explanations are assumed below.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                <p className="text-slate-500">May to June</p>
                <p className="font-mono text-base font-semibold text-amber-700 tabular-nums">
                  −12.2%
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">₹53.28 L → ₹46.77 L</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                <p className="text-slate-500">Jun–Jul vs Avg</p>
                <p className="font-mono text-base font-semibold text-amber-700 tabular-nums">
                  −13.7%
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">₹47.14 L vs ₹54.65 L</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                <p className="text-slate-500">Rebound (Aug)</p>
                <p className="font-mono text-base font-semibold text-emerald-700 tabular-nums">
                  +14.0%
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">₹47.51 L → ₹54.14 L</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                <p className="text-slate-500">Peak Month (Oct)</p>
                <p className="font-mono text-base font-semibold text-navy-900 tabular-nums">
                  ₹61.50 L
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">+12.5% vs average</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Product Sales Mix */}
      {showProductMix && (
        !canViewProducts ? (
          <RestrictedCard
            permissionKey="productSales"
            title="Product Sales Mix Restricted"
            accessRequests={accessRequests}
            onRequestAccess={onRequestAccess}
            compact
          />
        ) : (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-navy-900">
                Revenue by Product Category
              </h2>
              <p className="text-xs text-slate-500">
                Illustrative breakdown reconciled to ₹655.78 lakh total annual revenue
              </p>
            </div>

            <div className="space-y-4">
              {PRODUCT_LINES.map((line, index) => {
                const barColors = [
                  "bg-navy-900",
                  "bg-emerald-600",
                  "bg-navy-700",
                  "bg-emerald-400",
                ];
                return (
                  <div key={line.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <div>
                        <span className="font-medium text-slate-800">{line.name}</span>
                        <span className="hidden sm:inline text-slate-400"> · {line.applicationNote}</span>
                      </div>
                      <span className="font-mono font-semibold text-navy-900 tabular-nums whitespace-nowrap">
                        {formatLakhs(line.annualRevenue)} ({line.sharePct.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColors[index % barColors.length]}`}
                        style={{ width: `${line.sharePct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )
      )}
    </div>
  );
}
