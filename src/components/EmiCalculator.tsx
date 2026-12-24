import { RotateCcw } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { COMPANY_PROFILE, calculateEmi } from "../data/financialData";
import type { LoanParams } from "../data/financialData";
import { formatLakhs, formatRupees } from "../utils/formatters";

interface EmiCalculatorProps {
  loanParams: LoanParams;
  onChange: (next: LoanParams) => void;
  showRevenueContext?: boolean;
  showCashDebtContext?: boolean;
}

export function EmiCalculator({
  loanParams,
  onChange,
  showRevenueContext = true,
  showCashDebtContext = true,
}: EmiCalculatorProps) {
  const { amountLakhs, interestRatePct, tenureYears } = loanParams;
  const principalRupees = amountLakhs * 100000;
  const totalMonths = tenureYears * 12;
  const rawEmi = calculateEmi(principalRupees, interestRatePct, tenureYears);
  const emiRounded = Math.round(rawEmi);
  const totalPayable = emiRounded * totalMonths;
  const totalInterest = Math.max(0, totalPayable - principalRupees);
  const annualDebtServiceLakhs = (emiRounded * 12) / 100000;

  // Scale DSCR proxy inversely to proposed annual EMI vs baseline ₹45L @ 12% 5Y (₹12.012L/yr)
  const baselineAnnualEmiLakhs = (COMPANY_PROFILE.defaultEmiRupees * 12) / 100000;
  const adjustedDscrProxy =
    annualDebtServiceLakhs > 0
      ? COMPANY_PROFILE.dscrProxyWithNewLoan * (baselineAnnualEmiLakhs / annualDebtServiceLakhs)
      : 0;

  const emiToAvgMonthlyRevPct =
    (emiRounded / 100000 / COMPANY_PROFILE.averageMonthlyRevenueLakhs) * 100;
  const emiToLowestMonthPct = (emiRounded / 100000 / 46.77) * 100;

  const isDefaultScenario =
    Math.abs(amountLakhs - COMPANY_PROFILE.requestedLoanLakhs) < 0.01 &&
    Math.abs(interestRatePct - COMPANY_PROFILE.defaultRatePct) < 0.01 &&
    tenureYears === COMPANY_PROFILE.defaultTenureYears;

  const donutData = [
    { name: "Principal Amount", value: Math.round(principalRupees), color: "#0b1f3a" },
    { name: "Total Interest", value: Math.round(totalInterest), color: "#10b981" },
  ];

  const handleReset = () => {
    onChange({
      amountLakhs: COMPANY_PROFILE.requestedLoanLakhs,
      interestRatePct: COMPANY_PROFILE.defaultRatePct,
      tenureYears: COMPANY_PROFILE.defaultTenureYears,
    });
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-navy-900">
            Loan EMI &amp; Affordability Calculator
          </h2>
          <p className="text-xs text-slate-500">
            Illustrative loan assumptions · Default baseline: ₹45.00 L at 12.0% p.a. for 5 years
          </p>
        </div>
        {!isDefaultScenario && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset to ₹45L baseline
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <div className="lg:col-span-6 space-y-6">
          {/* Amount */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="loan-amount" className="text-sm font-medium text-slate-700">
                Loan Amount
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500">₹</span>
                <input
                  id="loan-amount-num"
                  type="number"
                  min={5}
                  max={100}
                  step={1}
                  value={amountLakhs}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) {
                      onChange({ ...loanParams, amountLakhs: Math.min(Math.max(v, 5), 100) });
                    }
                  }}
                  className="w-20 px-2 py-1 text-right font-mono text-sm font-semibold text-navy-900 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-600/30 tabular-nums"
                />
                <span className="text-xs text-slate-500">lakh</span>
              </div>
            </div>
            <input
              id="loan-amount"
              type="range"
              min={5}
              max={100}
              step={1}
              value={amountLakhs}
              onChange={(e) => onChange({ ...loanParams, amountLakhs: Number(e.target.value) })}
              className="horizon-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>₹5 L</span>
              <span>₹45 L (requested)</span>
              <span>₹100 L</span>
            </div>
          </div>

          {/* Interest Rate */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="interest-rate" className="text-sm font-medium text-slate-700">
                Annual Interest Rate
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="interest-rate-num"
                  type="number"
                  min={8}
                  max={20}
                  step={0.25}
                  value={interestRatePct}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) {
                      onChange({ ...loanParams, interestRatePct: Math.min(Math.max(v, 8), 20) });
                    }
                  }}
                  className="w-20 px-2 py-1 text-right font-mono text-sm font-semibold text-navy-900 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-600/30 tabular-nums"
                />
                <span className="text-xs text-slate-500">% p.a.</span>
              </div>
            </div>
            <input
              id="interest-rate"
              type="range"
              min={8}
              max={20}
              step={0.25}
              value={interestRatePct}
              onChange={(e) => onChange({ ...loanParams, interestRatePct: Number(e.target.value) })}
              className="horizon-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>8%</span>
              <span>12% baseline</span>
              <span>20%</span>
            </div>
          </div>

          {/* Tenure */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="loan-tenure" className="text-sm font-medium text-slate-700">
                Repayment Tenure
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="loan-tenure-num"
                  type="number"
                  min={1}
                  max={10}
                  step={1}
                  value={tenureYears}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) {
                      onChange({ ...loanParams, tenureYears: Math.min(Math.max(v, 1), 10) });
                    }
                  }}
                  className="w-16 px-2 py-1 text-right font-mono text-sm font-semibold text-navy-900 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-600/30 tabular-nums"
                />
                <span className="text-xs text-slate-500">
                  {tenureYears === 1 ? "year" : "years"} ({totalMonths} mo)
                </span>
              </div>
            </div>
            <input
              id="loan-tenure"
              type="range"
              min={1}
              max={10}
              step={1}
              value={tenureYears}
              onChange={(e) => onChange({ ...loanParams, tenureYears: Number(e.target.value) })}
              className="horizon-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>1 yr</span>
              <span>5 yrs baseline</span>
              <span>10 yrs</span>
            </div>
          </div>
        </div>

        {/* Live Output & Donut */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-5 border-b border-slate-100">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500">Estimated Monthly EMI</p>
              <p className="font-mono text-3xl font-semibold text-navy-900 tabular-nums">
                {formatRupees(emiRounded)}
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {formatLakhs(annualDebtServiceLakhs)} annual debt outflow
              </p>
            </div>

            <div className="w-36 h-36 shrink-0 mx-auto sm:mx-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={62}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {donutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown) => formatRupees(Number(val))}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-slate-500">
                <span className="w-2.5 h-2.5 rounded-xs bg-navy-900 inline-block shrink-0" />
                Principal
              </div>
              <p className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                {formatLakhs(amountLakhs)}
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-slate-500">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block shrink-0" />
                Total Interest
              </div>
              <p className="font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                {formatLakhs(totalInterest / 100000)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500">Total Payable</p>
              <p className="font-mono text-sm font-semibold text-slate-800 tabular-nums">
                {formatLakhs(totalPayable / 100000)}
              </p>
            </div>
          </div>

          {(showRevenueContext || showCashDebtContext) && (
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {showRevenueContext ? (
                <>
                  <div className="space-y-0.5">
                    <p className="text-slate-500">EMI / Avg Month Sales</p>
                    <p className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                      {emiToAvgMonthlyRevPct.toFixed(2)}%
                    </p>
                    <p className="text-[11px] text-slate-400">vs ₹54.65 L/mo avg</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-slate-500">EMI / June Dip Sales</p>
                    <p className="font-mono text-sm font-semibold text-amber-700 tabular-nums">
                      {emiToLowestMonthPct.toFixed(2)}%
                    </p>
                    <p className="text-[11px] text-slate-400">vs ₹46.77 L trough</p>
                  </div>
                </>
              ) : (
                <div className="sm:col-span-2 space-y-0.5">
                  <p className="text-slate-500">Revenue-to-EMI Ratios</p>
                  <p className="text-xs font-medium text-slate-600">Restricted by owner</p>
                </div>
              )}

              {showCashDebtContext ? (
                <div className="space-y-0.5">
                  <p className="text-slate-500">Scaled DSCR Proxy</p>
                  <p
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      adjustedDscrProxy >= 1.5
                        ? "text-emerald-700"
                        : adjustedDscrProxy >= 1.2
                        ? "text-amber-700"
                        : "text-rose-700"
                    }`}
                  >
                    {adjustedDscrProxy.toFixed(2)}x
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {adjustedDscrProxy >= 1.5
                      ? "Comfortable proxy"
                      : adjustedDscrProxy >= 1.2
                      ? "Tight headroom"
                      : "Elevated stress"}
                  </p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  <p className="text-slate-500">Scaled DSCR Proxy</p>
                  <p className="text-xs font-medium text-slate-600">Restricted by owner</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
