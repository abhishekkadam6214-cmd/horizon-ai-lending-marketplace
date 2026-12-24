import { Lock, CheckCircle2, ArrowRight } from "lucide-react";
import { PERMISSION_CATALOG } from "../data/financialData";
import type { AccessRequest, PermissionKey } from "../data/financialData";

interface RestrictedCardProps {
  permissionKey: PermissionKey;
  title?: string;
  accessRequests: AccessRequest[];
  onRequestAccess: (key: PermissionKey, reason?: string) => void;
  compact?: boolean;
}

export function RestrictedCard({
  permissionKey,
  title,
  accessRequests,
  onRequestAccess,
  compact = false,
}: RestrictedCardProps) {
  const meta = PERMISSION_CATALOG.find((p) => p.key === permissionKey);
  const pendingReq = accessRequests.find(
    (r) => r.permissionKey === permissionKey && r.status === "pending"
  );

  return (
    <div
      className={`bg-slate-50/90 border border-dashed border-slate-300 rounded-xl ${
        compact ? "p-5" : "p-7"
      } flex flex-col items-start justify-center gap-3`}
    >
      <div className="flex items-center gap-2 text-navy-900">
        <Lock className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-navy-900">
          {title || `${meta?.label ?? "Information"} Restricted`}
        </h3>
      </div>

      <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
        Mr. Kulkarni has disabled lender sharing for{" "}
        <span className="font-medium text-slate-800">{meta?.label.toLowerCase()}</span>.{" "}
        {meta?.impactWhenHidden}
      </p>

      <div className="pt-1">
        {pendingReq ? (
          <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
            <span>Access request sent · Awaiting approval from Mr. Kulkarni</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              onRequestAccess(
                permissionKey,
                `Requested by Ms. Iyer to complete underwriting review for the ₹45 lakh machinery loan.`
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Request Access</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
