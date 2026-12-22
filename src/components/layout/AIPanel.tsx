"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  X,
  Bot,
  Send,
  RotateCcw,
  Scroll,
  Crown,
  Landmark,
  ImageIcon,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useUIStore } from "@/hooks/useUIStore";
import { cn } from "@/lib/utils";
import type {
  RetrievedInscription,
  RetrievedRuler,
  RetrievedEntity,
} from "@/lib/ai/retrieval";

interface EvidenceBundle {
  inscriptions: RetrievedInscription[];
  rulers: RetrievedRuler[];
  entities: RetrievedEntity[];
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  evidence?: EvidenceBundle;
  isError?: boolean;
}

const SUGGESTED_PROMPTS = [
  "What do stone inscriptions reveal about female donors (upāsikā)?",
  "Give a narrative of cave donations at Mihintalē with inscription evidence.",
  "Explain the chronological debate around Vijaya and early Anuradhapura.",
  "Compare Anuradhapura and Polonnaruwa kingdoms with a clear analogy.",
];

/** Render inline **bold**, *italic*, and `code` cleanly */
function renderInline(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  return text.split(tokenRegex).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={i} className="italic text-slate-800">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          className="px-1 py-0.5 rounded bg-slate-100 text-amber-900 font-mono text-[11px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function isTableRow(line: string) {
  const t = line.trim();
  return t.startsWith("|") && t.endsWith("|") && t.includes("|");
}

function isTableSeparator(line: string) {
  const t = line.trim();
  return /^\|[\s:|-]+\|$/.test(t);
}

function parseTableCells(line: string) {
  return line
    .trim()
    .slice(1, -1)
    .split("|")
    .map((c) => c.trim());
}

/** Clean Markdown renderer supporting headings, tables, lists, bold, italic, and code */
function FormattedText({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Blank line
    if (!trimmed) {
      i++;
      continue;
    }

    // Markdown table block (header + separator + rows, ignoring blank lines between rows)
    if (isTableRow(trimmed)) {
      const tableRows: string[][] = [];
      let hasHeader = false;
      let j = i;

      while (j < lines.length) {
        const cur = lines[j].trim();
        if (!cur) {
          // Look ahead to see if table continues after blank line
          if (j + 1 < lines.length && isTableRow(lines[j + 1].trim())) {
            j++;
            continue;
          }
          break;
        }
        if (!isTableRow(cur)) break;
        if (isTableSeparator(cur)) {
          hasHeader = true;
        } else {
          tableRows.push(parseTableCells(cur));
        }
        j++;
      }

      if (tableRows.length > 0) {
        const headerRow = hasHeader ? tableRows[0] : null;
        const bodyRows = hasHeader ? tableRows.slice(1) : tableRows;

        blocks.push(
          <div
            key={`tbl-${i}`}
            className="my-2 overflow-x-auto rounded-lg border border-slate-200 bg-white"
          >
            <table className="w-full text-left border-collapse text-[11px]">
              {headerRow && (
                <thead className="bg-slate-100 text-slate-800 border-b border-slate-200">
                  <tr>
                    {headerRow.map((cell, ci) => (
                      <th key={ci} className="px-2.5 py-1.5 font-semibold whitespace-nowrap">
                        {renderInline(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {bodyRows.map((row, ri) => (
                  <tr key={ri} className="hover:bg-amber-50/40">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-2.5 py-1.5 align-top leading-snug">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        i = j;
        continue;
      }
    }

    // Headings (###, ##, #)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      blocks.push(
        <h4
          key={`h-${i}`}
          className={cn(
            "font-serif font-bold text-slate-900 pt-2",
            level === 1 ? "text-sm" : "text-xs"
          )}
        >
          {renderInline(content)}
        </h4>
      );
      i++;
      continue;
    }

    // Bullet list item
    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push(
        <div key={`b-${i}`} className="flex items-start gap-1.5 pl-1">
          <span className="text-amber-600 font-bold mt-0.5">•</span>
          <span className="flex-1">{renderInline(bulletMatch[1])}</span>
        </div>
      );
      i++;
      continue;
    }

    // Numbered list item
    const numMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (numMatch) {
      blocks.push(
        <div key={`n-${i}`} className="flex items-start gap-1.5 pl-1">
          <span className="text-amber-700 font-semibold shrink-0">{numMatch[1]}.</span>
          <span className="flex-1">{renderInline(numMatch[2])}</span>
        </div>
      );
      i++;
      continue;
    }

    // Regular paragraph
    blocks.push(
      <p key={`p-${i}`} className="leading-relaxed">
        {renderInline(trimmed)}
      </p>
    );
    i++;
  }

  return <div className="space-y-1.5 text-xs text-slate-700">{blocks}</div>;
}

export function AIPanel() {
  const {
    isAIPanelOpen,
    toggleAIPanel,
    setAIPanelOpen,
    aiPanelWidth,
    setAIPanelWidth,
    openModal,
  } = useUIStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const maxWidth = Math.min(820, window.innerWidth - 280);
      const nextWidth = Math.max(320, Math.min(maxWidth, window.innerWidth - e.clientX));
      setAIPanelWidth(nextWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setAIPanelWidth]);

  const sendMessage = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || isLoading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: prompt,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setInput("");
    setIsLoading(true);

    try {
      const history = nextMessages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt, history: history.slice(0, -1) }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to get response from AI Assistant.");
      }

      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.answer,
        evidence: data.evidence,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: err?.message || "Something went wrong while researching the archive.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating Toggle Button when closed */}
      {!isAIPanelOpen && (
        <button
          onClick={toggleAIPanel}
          title="Open AI Research Assistant"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 group"
        >
          <Sparkles className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12" />
          <span className="uppercase tracking-wider font-bold">AI Assistant</span>
        </button>
      )}

      {/* Mobile Backdrop */}
      {isAIPanelOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setAIPanelOpen(false)}
        />
      )}

      {/* Right Collapsible & Resizable AI Research Panel */}
      <aside
        style={
          isAIPanelOpen
            ? ({ "--panel-w": `${aiPanelWidth}px` } as React.CSSProperties)
            : undefined
        }
        className={cn(
          "fixed top-0 right-0 bottom-0 z-40 flex flex-col bg-white border-l border-slate-200 shadow-2xl",
          !isResizing && "transition-transform duration-300 ease-in-out",
          isAIPanelOpen
            ? "w-full sm:w-[var(--panel-w)] translate-x-0"
            : "w-0 translate-x-full pointer-events-none border-transparent"
        )}
      >
        {/* Left-edge Resize Handle (Desktop / Tablet) */}
        {isAIPanelOpen && (
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
            }}
            onDoubleClick={() => setAIPanelWidth(400)}
            title="Drag to resize AI Assistant (double-click to reset)"
            className={cn(
              "hidden sm:flex items-center justify-center absolute top-0 bottom-0 -left-1.5 w-3 cursor-col-resize z-50 group",
              isResizing && "bg-amber-500/15"
            )}
          >
            <div
              className={cn(
                "w-1 h-12 rounded-full transition-colors",
                isResizing
                  ? "bg-amber-600"
                  : "bg-slate-300/80 group-hover:bg-amber-500"
              )}
            />
          </div>
        )}
        {isAIPanelOpen && (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200 bg-slate-50/80 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 text-amber-800 border border-amber-200">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold text-slate-900 leading-tight">
                    Itihaasa AI Assistant
                  </h3>
                  <span className="text-[10px] font-medium text-emerald-700 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Grounded in 1,534 Inscriptions & Chronicles
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    onClick={() => setMessages([])}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                    title="New conversation"
                    aria-label="New conversation"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setAIPanelOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                  aria-label="Close AI Panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-slate-50/50">
              {messages.length === 0 ? (
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                    <div className="flex items-center gap-1.5 text-amber-800 font-semibold text-xs">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>Ask the Historical Archive</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Ask about rulers, kingdoms, historical situations, or request analogies and narratives backed by primary stone inscriptions. Click any cited record to view its stone rubbing.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                      Try asking:
                    </span>
                    {SUGGESTED_PROMPTS.map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => sendMessage(prompt)}
                        className="w-full text-left p-3 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-xs text-slate-700 hover:text-amber-950 transition-colors shadow-2xs"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col space-y-2",
                      msg.role === "user" ? "items-end" : "items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[92%] rounded-2xl px-3.5 py-2.5 shadow-2xs",
                        msg.role === "user"
                          ? "bg-amber-600 text-white text-xs leading-relaxed rounded-br-sm"
                          : msg.isError
                            ? "bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-bl-sm"
                            : "bg-white border border-slate-200 rounded-bl-sm"
                      )}
                    >
                      {msg.role === "user" ? (
                        <p>{msg.content}</p>
                      ) : msg.isError ? (
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                          <p>{msg.content}</p>
                        </div>
                      ) : (
                        <FormattedText text={msg.content} />
                      )}
                    </div>

                    {/* Clickable Grounded Evidence Chips */}
                    {msg.role === "assistant" && msg.evidence && (
                      <div className="w-full space-y-1.5 pl-0.5">
                        {(msg.evidence.inscriptions.length > 0 ||
                          msg.evidence.rulers.length > 0 ||
                          msg.evidence.entities.length > 0) && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                              Cited Archive Evidence (Click to inspect):
                            </span>
                          )}

                        <div className="flex flex-wrap gap-1.5">
                          {/* Inscription Chips */}
                          {msg.evidence.inscriptions.map((insc) => (
                            <button
                              key={`ev-insc-${insc.id}`}
                              onClick={() => openModal("inscription", insc)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-orange-50 hover:bg-orange-100 border border-orange-300 text-[11px] font-medium text-orange-950 transition-colors max-w-[200px]"
                              title={`Inspect Inscription #${insc.inscription_number ?? insc.id} (${insc.site})`}
                            >
                              <Scroll className="w-3 h-3 text-orange-700 shrink-0" />
                              <span className="font-semibold shrink-0">
                                #{insc.inscription_number ?? insc.id}
                              </span>
                              <span className="truncate opacity-80">
                                {insc.site || "Site"}
                              </span>
                              {insc.images && insc.images.length > 0 && (
                                <ImageIcon className="w-2.5 h-2.5 text-orange-700 shrink-0" />
                              )}
                            </button>
                          ))}

                          {/* Ruler Chips */}
                          {msg.evidence.rulers.map((ruler) => (
                            <button
                              key={`ev-ruler-${ruler.id}`}
                              onClick={() => openModal("ruler", ruler)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[11px] font-medium text-emerald-950 transition-colors max-w-[180px]"
                              title={`Inspect ruler ${ruler.name}`}
                            >
                              <Crown className="w-3 h-3 text-emerald-700 shrink-0" />
                              <span className="truncate font-semibold">
                                {ruler.name}
                              </span>
                            </button>
                          ))}

                          {/* Kingdom Chips */}
                          {msg.evidence.entities.map((ent) => (
                            <button
                              key={`ev-ent-${ent.id}`}
                              onClick={() => openModal("entity", ent)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-[11px] font-medium text-indigo-950 transition-colors max-w-[180px]"
                              title={`Inspect kingdom ${ent.name}`}
                            >
                              <Landmark className="w-3 h-3 text-indigo-700 shrink-0" />
                              <span className="truncate font-semibold">
                                {ent.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}

              {isLoading && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-500 w-fit shadow-2xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                  <span>Searching inscriptions & chronicles...</span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Message Input Footer */}
            <div className="p-3 border-t border-slate-200 bg-white shrink-0">
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about inscriptions, kings, eras, or analogies..."
                  disabled={isLoading}
                  className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors disabled:opacity-60"
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={isLoading || !input.trim()}
                  className="p-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors shrink-0 shadow-xs"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5 text-center">
                Powered by Groq · Evidence retrieved live from Supabase
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
