import { useEffect, useRef, useState } from "react";
import { Send, RotateCcw, AlertCircle, ShieldCheck } from "lucide-react";
import { PERMISSION_CATALOG } from "../data/financialData";
import type { ChatMessage, LoanParams, Permissions, UserRole } from "../data/financialData";
import { formatShortTime } from "../utils/formatters";

interface AiAssistantPanelProps {
  role: UserRole;
  permissions: Permissions;
  loanParams: LoanParams;
  messages: ChatMessage[];
  onAddMessages: (next: ChatMessage[]) => void;
  onResetMessages: () => void;
}

const OWNER_PROMPTS = [
  "Who owes me money?",
  "Which customer should I contact first?",
  "Can I afford a ₹45 lakh loan?",
  "Why did sales decrease in June and July?",
  "Is the business financially stable?",
];

const LENDER_PROMPTS = [
  "What are the major lending risks?",
  "What additional information should the lender request?",
  "Is the business financially stable?",
  "Can Shree Ganesh Polymers afford a ₹45 lakh loan?",
  "Why did sales decrease in June and July?",
];

/** Safe inline markdown renderer (bold **text** and bullet lines, zero dangerouslySetInnerHTML) */
function FormattedReply({ text }: { text: string }) {
  const lines = text.split("\n");

  const renderInlineBold = (line: string, keyPrefix: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-navy-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
    });
  };

  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed text-slate-700">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
              <p className="flex-1">{renderInlineBold(line.slice(2), `b-${idx}`)}</p>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(line, `p-${idx}`)}</p>;
      })}
    </div>
  );
}

export function AiAssistantPanel({
  role,
  permissions,
  loanParams,
  messages,
  onAddMessages,
  onResetMessages,
}: AiAssistantPanelProps) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const suggestedPrompts = role === "owner" ? OWNER_PROMPTS : LENDER_PROMPTS;
  const roleMessages = messages.filter((m) => m.perspective === role);

  const sharedLabels = PERMISSION_CATALOG.filter((p) => permissions[p.key]).map((p) => p.label);
  const restrictedLabels = PERMISSION_CATALOG.filter((p) => !permissions[p.key]).map((p) => p.label);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roleMessages.length, isLoading]);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: formatShortTime(),
      perspective: role,
    };

    const updatedHistory = [...roleMessages, userMsg];
    onAddMessages([...messages, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          permissions,
          loanParams,
          messages: updatedHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || "Unable to get a response from the AI assistant.");
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        timestamp: formatShortTime(),
        perspective: role,
      };
      onAddMessages([...messages, userMsg, assistantMsg]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to contact the AI financial assistant.";
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl flex flex-col h-[calc(100vh-195px)] min-h-[540px] max-h-[780px]">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-navy-900">
            Horizon AI Financial Assistant
          </h2>
          <p className="text-xs text-slate-500">
            Active perspective:{" "}
            <strong className="text-navy-900">
              {role === "owner" ? "Mr. Kulkarni (Full Owner Access)" : "Ms. Iyer (Permission-Filtered Lender View)"}
            </strong>
          </p>
        </div>
        {roleMessages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              onResetMessages();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            New Chat
          </button>
        )}
      </div>

      {/* Live Permission Scope Notice */}
      <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-100 flex items-start gap-2 text-[11px] text-slate-600">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
        <p className="leading-relaxed">
          {role === "owner" ? (
            <>
              Gemini can analyze all of Shree Ganesh Polymers&apos; records for you. Lender is
              currently authorized for{" "}
              <span className="font-medium text-slate-800">{sharedLabels.length}/6</span> categories.
            </>
          ) : (
            <>
              <span className="font-medium text-slate-800">Authorized scope:</span>{" "}
              {sharedLabels.length > 0 ? sharedLabels.join(", ") : "None"}.
              {restrictedLabels.length > 0 && (
                <>
                  {" "}
                  <span className="text-slate-500">
                    Excluded from AI: {restrictedLabels.join(", ")}.
                  </span>
                </>
              )}
            </>
          )}
        </p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {roleMessages.length === 0 ? (
          <div className="h-full flex flex-col justify-center max-w-2xl mx-auto space-y-6">
            <div className="space-y-2 text-center">
              <h3 className="text-lg font-semibold text-navy-900">
                Ask a financial question
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-lg mx-auto">
                Powered by Gemini on the live server. Every answer relies strictly on your
                authorized financial dataset and never fabricates unavailable explanations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendMessage(prompt)}
                  className="text-left px-4 py-3 text-xs font-medium text-navy-900 bg-slate-50 border border-slate-200 rounded-lg hover:border-emerald-500 hover:bg-emerald-50/40 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {roleMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-navy-900 text-white text-[13px] leading-relaxed"
                      : "bg-slate-50 border border-slate-200"
                  }`}
                >
                  {msg.role === "user" ? (
                    <p>{msg.content}</p>
                  ) : (
                    <FormattedReply text={msg.content} />
                  )}
                </div>
                <span className="text-[10px] text-slate-400 px-1">
                  {msg.role === "user" ? (role === "owner" ? "Mr. Kulkarni" : "Ms. Iyer") : "Horizon AI"} · {msg.timestamp}
                </span>
              </div>
            ))}

            {isLoading && (
              <div className="flex flex-col items-start gap-1">
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-500">
                  Analyzing authorized financials…
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-medium">Could not complete request</p>
                  <p>{errorMsg}</p>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </>
        )}
      </div>

      {/* Quick Prompts Row (when chat active) */}
      {roleMessages.length > 0 && (
        <div className="px-6 py-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
          {suggestedPrompts.slice(0, 3).map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isLoading}
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1 text-[11px] font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-md hover:border-slate-300 hover:text-navy-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="px-5 py-3.5 border-t border-slate-200 flex items-center gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          placeholder={
            role === "owner"
              ? "Ask about cash flow, collections, June–July dip, or loan affordability..."
              : "Ask about lending risks, DSCR proxy, missing documents, or concentration..."
          }
          className="flex-1 px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:bg-white transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-navy-900 rounded-lg hover:bg-navy-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </section>
  );
}
