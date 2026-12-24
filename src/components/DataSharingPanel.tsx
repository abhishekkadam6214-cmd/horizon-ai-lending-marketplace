import { useState } from "react";
import { Check, Lock, ShieldCheck, X, ArrowRight } from "lucide-react";
import { PERMISSION_CATALOG } from "../data/financialData";
import type {
  AccessRequest,
  PermissionKey,
  Permissions,
  UserRole,
} from "../data/financialData";

interface DataSharingPanelProps {
  role: UserRole;
  permissions: Permissions;
  accessRequests: AccessRequest[];
  onTogglePermission: (key: PermissionKey) => void;
  onRequestAccess: (key: PermissionKey, reason?: string) => void;
  onResolveRequest: (requestId: string, action: "approved" | "declined") => void;
  onBulkSetPermissions: (value: boolean) => void;
}

export function DataSharingPanel({
  role,
  permissions,
  accessRequests,
  onTogglePermission,
  onRequestAccess,
  onResolveRequest,
  onBulkSetPermissions,
}: DataSharingPanelProps) {
  const [reasonDrafts, setReasonDrafts] = useState<Partial<Record<PermissionKey, string>>>({});
  const [activeRequestKey, setActiveRequestKey] = useState<PermissionKey | null>(null);

  const authorizedCount = PERMISSION_CATALOG.filter((p) => permissions[p.key]).length;
  const pendingRequests = accessRequests.filter((r) => r.status === "pending");

  const handleSubmitRequest = (key: PermissionKey) => {
    const customReason = reasonDrafts[key]?.trim();
    onRequestAccess(
      key,
      customReason ||
        "Required to finalize credit risk evaluation for the ₹45 lakh machinery loan."
    );
    setActiveRequestKey(null);
    setReasonDrafts((prev) => ({ ...prev, [key]: "" }));
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-navy-900">
            {role === "owner"
              ? "Smart Data Sharing & Permission Controls"
              : "Authorized Borrower Data Access"}
          </h2>
          <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
            {role === "owner"
              ? "Choose exactly what Ms. Iyer and the Horizon AI assistant can inspect when evaluating your ₹45 lakh loan. Revoking any toggle hides it instantly across lender dashboards and AI prompts."
              : "Below are the live data-sharing permissions granted by Mr. Kulkarni. The AI Financial Assistant enforces the exact same boundaries."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="text-xs text-slate-600 pr-2">
            <span className="font-mono font-semibold text-navy-900 tabular-nums">
              {authorizedCount}/{PERMISSION_CATALOG.length}
            </span>{" "}
            categories shared
          </div>
          {role === "owner" && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onBulkSetPermissions(true)}
                className="px-3 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-200 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Share All
              </button>
              <button
                type="button"
                onClick={() => onBulkSetPermissions(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Revoke All
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Pending Requests Inbox (Owner) */}
      {role === "owner" && pendingRequests.length > 0 && (
        <section className="bg-amber-50/70 border border-amber-200 rounded-xl p-6 space-y-4">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-navy-900">
              Pending Lender Access Requests ({pendingRequests.length})
            </h3>
            <p className="text-xs text-amber-900/80">
              Review Ms. Iyer&apos;s request to unlock additional underwriting data.
            </p>
          </div>

          <div className="divide-y divide-amber-200/70">
            {pendingRequests.map((req) => {
              const meta = PERMISSION_CATALOG.find((p) => p.key === req.permissionKey);
              return (
                <div
                  key={req.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-navy-900">
                      {meta?.label ?? req.permissionKey}
                      <span className="text-xs font-normal text-slate-500">
                        {" "}
                        · {req.requestedBy} · {req.requestedAt}
                      </span>
                    </p>
                    <p className="text-xs text-slate-700">{req.reason}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onResolveRequest(req.id, "approved")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Approve &amp; Share
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolveRequest(req.id, "declined")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Permission Grid / List */}
      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {PERMISSION_CATALOG.map((item) => {
          const isAllowed = permissions[item.key];
          const pendingReq = accessRequests.find(
            (r) => r.permissionKey === item.key && r.status === "pending"
          );

          return (
            <div
              key={item.key}
              className="p-5 sm:p-6 flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-navy-900">{item.label}</h3>
                  <span className="text-xs text-slate-400">·</span>
                  <span
                    className={`text-xs font-medium ${
                      item.sensitivity === "Confidential"
                        ? "text-rose-700"
                        : item.sensitivity === "Elevated"
                        ? "text-amber-700"
                        : "text-slate-600"
                    }`}
                  >
                    {item.sensitivity} sensitivity
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                {!isAllowed && (
                  <p className="text-[11px] text-slate-500 pt-0.5">
                    When restricted: {item.impactWhenHidden}
                  </p>
                )}

                {/* Inline Lender Custom Request Form */}
                {role === "lender" && !isAllowed && activeRequestKey === item.key && (
                  <div className="pt-3 flex flex-col sm:flex-row gap-2 max-w-xl">
                    <input
                      type="text"
                      value={reasonDrafts[item.key] ?? ""}
                      onChange={(e) =>
                        setReasonDrafts((prev) => ({ ...prev, [item.key]: e.target.value }))
                      }
                      placeholder="Brief underwriting reason (optional)..."
                      className="flex-1 px-3 py-2 text-xs text-slate-800 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSubmitRequest(item.key)}
                        className="px-3.5 py-2 text-xs font-medium text-white bg-navy-900 rounded-lg hover:bg-navy-800 cursor-pointer whitespace-nowrap"
                      >
                        Send Request
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveRequestKey(null)}
                        className="px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right control */}
              <div className="flex items-center gap-4 shrink-0 md:pt-1">
                {role === "owner" ? (
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-medium ${
                        isAllowed ? "text-emerald-700" : "text-slate-500"
                      }`}
                    >
                      {isAllowed ? "Shared" : "Hidden"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isAllowed}
                      aria-label={`Toggle sharing for ${item.label}`}
                      onClick={() => onTogglePermission(item.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600/40 ${
                        isAllowed ? "bg-emerald-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                          isAllowed ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                ) : isAllowed ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Authorized</span>
                  </div>
                ) : pendingReq ? (
                  <span className="text-xs font-medium text-amber-700 whitespace-nowrap">
                    Request Pending
                  </span>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      Restricted
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveRequestKey(item.key)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Request Access</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Request Activity Log */}
      {accessRequests.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-navy-900">Access Request History</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {accessRequests.map((req) => {
              const meta = PERMISSION_CATALOG.find((p) => p.key === req.permissionKey);
              const statusClass =
                req.status === "approved"
                  ? "text-emerald-700 font-medium"
                  : req.status === "declined"
                  ? "text-rose-700 font-medium"
                  : "text-amber-700 font-medium";
              return (
                <div
                  key={req.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-medium text-navy-900">
                      {meta?.label ?? req.permissionKey}
                    </span>
                    <span className="text-slate-400"> · {req.requestedAt}</span>
                    <p className="text-slate-500 mt-0.5">{req.reason}</p>
                  </div>
                  <span className={`capitalize ${statusClass}`}>{req.status}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
