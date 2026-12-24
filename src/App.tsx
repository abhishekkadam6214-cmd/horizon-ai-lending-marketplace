import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileSpreadsheet,
  Calculator,
  ShieldCheck,
  MessageSquareText,
  Menu,
  X,
  ArrowLeftRight,
  RotateCcw,
} from "lucide-react";
import {
  COMPANY_PROFILE,
  DEFAULT_PERMISSIONS,
  INITIAL_ACCESS_REQUESTS,
} from "./data/financialData";
import type {
  AccessRequest,
  ChatMessage,
  DecisionStatus,
  LoanParams,
  PermissionKey,
  Permissions,
  UserRole,
} from "./data/financialData";
import { formatShortTime } from "./utils/formatters";
import { BrandMark } from "./components/BrandMark";
import { OwnerDashboard } from "./components/OwnerDashboard";
import { LenderDashboard } from "./components/LenderDashboard";
import { ReceivablesPanel } from "./components/ReceivablesPanel";
import { EmiCalculator } from "./components/EmiCalculator";
import { DataSharingPanel } from "./components/DataSharingPanel";
import { AiAssistantPanel } from "./components/AiAssistantPanel";

const STORAGE_KEY = "horizon_lending_demo_v1";

type TabId = "overview" | "receivables" | "calculator" | "sharing" | "assistant";

interface PersistedState {
  role: UserRole;
  permissions: Permissions;
  accessRequests: AccessRequest[];
  decisionStatus: DecisionStatus;
  decisionNote: string;
  loanParams: LoanParams;
  checkedDocIds: string[];
}

const DEFAULT_STATE: PersistedState = {
  role: "owner",
  permissions: DEFAULT_PERMISSIONS,
  accessRequests: INITIAL_ACCESS_REQUESTS,
  decisionStatus: "pending",
  decisionNote: "",
  loanParams: {
    amountLakhs: COMPANY_PROFILE.requestedLoanLakhs,
    interestRatePct: COMPANY_PROFILE.defaultRatePct,
    tenureYears: COMPANY_PROFILE.defaultTenureYears,
  },
  checkedDocIds: ["doc-1"],
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      role: parsed.role === "lender" ? "lender" : "owner",
      permissions: { ...DEFAULT_PERMISSIONS, ...(parsed.permissions ?? {}) },
      accessRequests: Array.isArray(parsed.accessRequests)
        ? parsed.accessRequests
        : INITIAL_ACCESS_REQUESTS,
      decisionStatus:
        parsed.decisionStatus === "approved" ||
        parsed.decisionStatus === "conditional" ||
        parsed.decisionStatus === "rejected"
          ? parsed.decisionStatus
          : "pending",
      decisionNote: typeof parsed.decisionNote === "string" ? parsed.decisionNote : "",
      loanParams: {
        amountLakhs: Number(parsed.loanParams?.amountLakhs) || DEFAULT_STATE.loanParams.amountLakhs,
        interestRatePct:
          Number(parsed.loanParams?.interestRatePct) || DEFAULT_STATE.loanParams.interestRatePct,
        tenureYears: Number(parsed.loanParams?.tenureYears) || DEFAULT_STATE.loanParams.tenureYears,
      },
      checkedDocIds: Array.isArray(parsed.checkedDocIds)
        ? parsed.checkedDocIds
        : DEFAULT_STATE.checkedDocIds,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const pendingRequestCount = state.accessRequests.filter((r) => r.status === "pending").length;

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    {
      id: "overview",
      label: state.role === "owner" ? "Business Overview" : "Credit Evaluation",
      icon: LayoutDashboard,
    },
    {
      id: "receivables",
      label: "Receivables & Ageing",
      icon: FileSpreadsheet,
    },
    {
      id: "calculator",
      label: "Loan EMI Calculator",
      icon: Calculator,
    },
    {
      id: "sharing",
      label: "Smart Data Sharing",
      icon: ShieldCheck,
      badge: state.role === "owner" && pendingRequestCount > 0 ? pendingRequestCount : undefined,
    },
    {
      id: "assistant",
      label: "AI Assistant",
      icon: MessageSquareText,
    },
  ];

  const handleTogglePermission = (key: PermissionKey) => {
    setState((prev) => {
      const nextVal = !prev.permissions[key];
      showToast(nextVal ? "Permission enabled for lender & AI." : "Access revoked for lender & AI.");
      return {
        ...prev,
        permissions: { ...prev.permissions, [key]: nextVal },
      };
    });
  };

  const handleBulkSetPermissions = (value: boolean) => {
    setState((prev) => ({
      ...prev,
      permissions: {
        revenue: value,
        cashAndDebt: value,
        receivables: value,
        customerIdentities: value,
        invoiceDetails: value,
        productSales: value,
      },
    }));
    showToast(value ? "All data categories shared." : "All lender data access revoked.");
  };

  const handleRequestAccess = (key: PermissionKey, reason?: string) => {
    setState((prev) => {
      const exists = prev.accessRequests.some(
        (r) => r.permissionKey === key && r.status === "pending"
      );
      if (exists) return prev;
      const newReq: AccessRequest = {
        id: `req-${Date.now()}`,
        permissionKey: key,
        requestedBy: "Ms. Iyer (Credit Officer)",
        reason:
          reason ||
          "Requested to verify financial metrics for the ₹45 lakh machinery loan underwriting.",
        requestedAt: `Today, ${formatShortTime()}`,
        status: "pending",
      };
      return {
        ...prev,
        accessRequests: [newReq, ...prev.accessRequests],
      };
    });
    showToast("Access request sent to Mr. Kulkarni.");
  };

  const handleResolveRequest = (requestId: string, action: "approved" | "declined") => {
    setState((prev) => {
      const target = prev.accessRequests.find((r) => r.id === requestId);
      if (!target) return prev;
      const nextRequests = prev.accessRequests.map((r) =>
        r.id === requestId ? { ...r, status: action } : r
      );
      const nextPermissions =
        action === "approved"
          ? { ...prev.permissions, [target.permissionKey]: true }
          : prev.permissions;
      return {
        ...prev,
        accessRequests: nextRequests,
        permissions: nextPermissions,
      };
    });
    showToast(
      action === "approved"
        ? "Request approved — lender & AI access updated."
        : "Access request declined."
    );
  };

  const handleSetDecision = (status: DecisionStatus, note: string) => {
    setState((prev) => ({
      ...prev,
      decisionStatus: status,
      decisionNote: note,
    }));
    showToast(
      status === "approved"
        ? "Loan approved — Mr. Kulkarni's dashboard updated."
        : status === "conditional"
        ? "Conditional approval recorded."
        : "Application rejection recorded."
    );
  };

  const handleToggleDoc = (docId: string) => {
    setState((prev) => {
      const exists = prev.checkedDocIds.includes(docId);
      return {
        ...prev,
        checkedDocIds: exists
          ? prev.checkedDocIds.filter((id) => id !== docId)
          : [...prev.checkedDocIds, docId],
      };
    });
  };

  const handleSwitchRole = (nextRole: UserRole) => {
    if (nextRole === state.role) return;
    setState((prev) => ({ ...prev, role: nextRole }));
    setMobileMenuOpen(false);
    showToast(
      nextRole === "owner"
        ? "Switched to Business Owner view (Mr. Kulkarni)."
        : "Switched to Lender Credit Officer view (Ms. Iyer)."
    );
  };

  const handleResetDemo = () => {
    setState(DEFAULT_STATE);
    setChatMessages([]);
    setActiveTab("overview");
    showToast("Demo state reset to initial baseline.");
  };

  const currentTabTitle = navItems.find((n) => n.id === activeTab)?.label ?? "Dashboard";
  const avatarSrc =
    state.role === "owner"
      ? "/src/assets/images/avatar_kulkarni_1798119853092.jpg"
      : "/src/assets/images/avatar_iyer_1798119853389.jpg";

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-900 text-slate-200 select-none">
      {/* Brand */}
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/10 shrink-0">
        <BrandMark inverted />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-300 hover:text-white cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Switcher */}
      <div className="p-4 border-b border-white/10 space-y-2">
        <p className="text-[11px] font-medium text-slate-400 px-1">Simulated Role</p>
        <div className="grid grid-cols-2 gap-1 p-1 bg-navy-950/70 rounded-lg">
          <button
            type="button"
            onClick={() => handleSwitchRole("owner")}
            className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              state.role === "owner"
                ? "bg-emerald-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Owner
          </button>
          <button
            type="button"
            onClick={() => handleSwitchRole("lender")}
            className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              state.role === "lender"
                ? "bg-emerald-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Lender
          </button>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-white/12 text-white"
                  : "text-slate-300 hover:bg-white/6 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-emerald-400" : "text-slate-400"
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="font-mono text-[11px] font-semibold text-amber-300 tabular-nums shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active User Footer */}
      <div className="p-4 border-t border-white/10 space-y-3 shrink-0">
        <div className="flex items-center gap-3">
          <img
            src={avatarSrc}
            alt={state.role === "owner" ? COMPANY_PROFILE.ownerName : COMPANY_PROFILE.lenderName}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border border-white/20 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {state.role === "owner" ? COMPANY_PROFILE.ownerName : COMPANY_PROFILE.lenderName}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {state.role === "owner" ? COMPANY_PROFILE.name : "Horizon Credit Team"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleResetDemo}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-slate-300 hover:text-white border border-white/15 rounded-md hover:bg-white/5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Clean 3-Zone Contract) */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:text-navy-900 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
                {state.role === "owner" ? "Owner Workspace" : "Lender Workspace"}
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-navy-900 truncate">{currentTabTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSwitchRole(state.role === "owner" ? "lender" : "owner")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span>
                Switch to {state.role === "owner" ? "Lender" : "Owner"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("assistant")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
              Ask AI
            </button>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto space-y-6">
          {activeTab === "overview" &&
            (state.role === "owner" ? (
              <OwnerDashboard
                permissions={state.permissions}
                loanParams={state.loanParams}
                accessRequests={state.accessRequests}
                decisionStatus={state.decisionStatus}
                decisionNote={state.decisionNote}
                onNavigate={(t) => setActiveTab(t as TabId)}
                onRequestAccess={handleRequestAccess}
              />
            ) : (
              <LenderDashboard
                permissions={state.permissions}
                loanParams={state.loanParams}
                accessRequests={state.accessRequests}
                decisionStatus={state.decisionStatus}
                decisionNote={state.decisionNote}
                checkedDocIds={state.checkedDocIds}
                onToggleDoc={handleToggleDoc}
                onSetDecision={handleSetDecision}
                onRequestAccess={handleRequestAccess}
                onNavigate={(t) => setActiveTab(t as TabId)}
              />
            ))}

          {activeTab === "receivables" && (
            <ReceivablesPanel
              role={state.role}
              permissions={state.permissions}
              accessRequests={state.accessRequests}
              onRequestAccess={handleRequestAccess}
            />
          )}

          {activeTab === "calculator" && (
            <EmiCalculator
              loanParams={state.loanParams}
              onChange={(next) => setState((prev) => ({ ...prev, loanParams: next }))}
              showRevenueContext={state.role === "owner" || state.permissions.revenue}
              showCashDebtContext={state.role === "owner" || state.permissions.cashAndDebt}
            />
          )}

          {activeTab === "sharing" && (
            <DataSharingPanel
              role={state.role}
              permissions={state.permissions}
              accessRequests={state.accessRequests}
              onTogglePermission={handleTogglePermission}
              onRequestAccess={handleRequestAccess}
              onResolveRequest={handleResolveRequest}
              onBulkSetPermissions={handleBulkSetPermissions}
            />
          )}

          {activeTab === "assistant" && (
            <AiAssistantPanel
              role={state.role}
              permissions={state.permissions}
              loanParams={state.loanParams}
              messages={chatMessages}
              onAddMessages={setChatMessages}
              onResetMessages={() =>
                setChatMessages((prev) => prev.filter((m) => m.perspective !== state.role))
              }
            />
          )}

          <footer className="pt-4 pb-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              Horizon – AI Lending Marketplace · Prototype with simulated user roles &amp; local browser state
            </span>
            <span>
              Sample accounting dataset ({COMPANY_PROFILE.datasetPeriod}) · Illustrative loan terms &amp; ledger breakdowns
            </span>
          </footer>
        </main>
      </div>

      {/* Transient Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-navy-900 text-white text-xs font-medium shadow-lg border border-white/10"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
