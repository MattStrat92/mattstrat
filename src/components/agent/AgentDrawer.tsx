import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  PlusCircle,
  Send,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useMattStratStore } from '../../store/useMattStratStore';
import { AGENT_MODE_ORDER, AGENT_MODES, CATEGORY_META } from '../../constants/strategy';
import type { AgentMode, AgentScope } from '../../types/strategy';
import { runStrategyAgent } from '../../services/aiClient';
import { uid } from '../../utils/uid';

interface AgentDrawerProps {
  onFocusCanvas?: () => void;
  externalPrompt?: string | null;
  onConsumeExternalPrompt?: () => void;
}

export function AgentDrawer({
  onFocusCanvas,
  externalPrompt,
  onConsumeExternalPrompt,
}: AgentDrawerProps) {
  const boards = useMattStratStore((s) => s.boards);
  const activeBoardId = useMattStratStore((s) => s.activeBoardId);
  const nodes = useMattStratStore((s) => s.nodes);
  const edges = useMattStratStore((s) => s.edges);
  const activeMode = useMattStratStore((s) => s.activeMode);
  const activeScope = useMattStratStore((s) => s.activeScope);
  const isGenerating = useMattStratStore((s) => s.isGenerating);
  const aiConfig = useMattStratStore((s) => s.aiConfig);

  const setActiveMode = useMattStratStore((s) => s.setActiveMode);
  const setActiveScope = useMattStratStore((s) => s.setActiveScope);
  const setIsGenerating = useMattStratStore((s) => s.setIsGenerating);
  const appendMessage = useMattStratStore((s) => s.appendMessage);
  const markMutationApplied = useMattStratStore((s) => s.markMutationApplied);
  const applyMutations = useMattStratStore((s) => s.applyMutations);
  const clearChat = useMattStratStore((s) => s.clearChat);
  const setRightDrawerOpen = useMattStratStore((s) => s.setRightDrawerOpen);
  const setSettingsOpen = useMattStratStore((s) => s.setSettingsOpen);
  const showToast = useMattStratStore((s) => s.showToast);

  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? boards[0],
    [boards, activeBoardId]
  );

  const selectedCount = useMemo(
    () => nodes.filter((n) => n.selected && n.type !== 'group').length,
    [nodes]
  );

  const hasLiveKey = Boolean(
    aiConfig.apiKey.trim() ||
      aiConfig.proxyUrl.trim() ||
      ((import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ?? '').trim()
  );

  const modeMeta = AGENT_MODES[activeMode];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeBoard.chat.length, isGenerating]);

  const handleSend = async (promptOverride?: string, modeOverride?: AgentMode) => {
    const text = (promptOverride ?? input).trim();
    if (!text || isGenerating) return;
    const modeToUse = modeOverride ?? activeMode;
    setError(null);
    if (!promptOverride) setInput('');

    appendMessage({
      id: uid('msg'),
      role: 'user',
      mode: modeToUse,
      content: text,
      timestamp: Date.now(),
    });

    setIsGenerating(true);
    try {
      const response = await runStrategyAgent({
        prompt: text,
        mode: modeToUse,
        scope: activeScope,
        nodes,
        edges,
        config: aiConfig,
      });

      appendMessage({
        id: uid('msg'),
        role: 'assistant',
        mode: modeToUse,
        content: response.content,
        questions: response.questions,
        bullets: response.bullets,
        mutations: response.mutations,
        engine: response.engine,
        scopeUsed: response.scopeUsed,
        contextNodeCount: response.contextNodeCount,
        timestamp: Date.now(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI strategist.');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (externalPrompt && externalPrompt.trim()) {
      handleSend(externalPrompt);
      onConsumeExternalPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  const handleApplyToCanvas = (messageId: string) => {
    const msg = activeBoard.chat.find((m) => m.id === messageId);
    if (!msg?.mutations || msg.mutations.applied) return;
    applyMutations(msg.mutations);
    markMutationApplied(messageId);
    setTimeout(() => onFocusCanvas?.(), 100);
  };

  const scopes: { id: AgentScope; label: string }[] = [
    { id: 'board', label: `Board (${nodes.filter((n) => n.type !== 'group').length})` },
    { id: 'selected', label: `Selected (${selectedCount})` },
    { id: 'cluster', label: 'Cluster' },
  ];

  return (
    <aside className="flex h-full w-full flex-col bg-white dark:bg-slate-900 border-l border-slate-200/80 dark:border-slate-800">
      {/* Drawer Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/75 dark:border-slate-800 px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-900 to-indigo-700 text-white shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold leading-tight text-slate-900 dark:text-slate-100">
              MattStrat Agent
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex items-center gap-1 text-[10.5px] font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  hasLiveKey ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              {hasLiveKey ? 'Live Gemini connected' : 'Local Strategist · add API key'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {activeBoard.chat.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearChat();
                showToast('Cleared agent thread');
              }}
              title="Clear chat history"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="AI settings & system rules"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setRightDrawerOpen(false)}
            title="Collapse drawer"
            className="hidden md:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mode Switchable Pills */}
      <div className="border-b border-slate-100 dark:border-slate-800/80 px-3 py-2.5 space-y-2">
        <div className="grid grid-cols-2 gap-1.5">
          {AGENT_MODE_ORDER.map((modeId) => {
            const m = AGENT_MODES[modeId];
            const active = activeMode === modeId;
            return (
              <button
                key={modeId}
                type="button"
                onClick={() => setActiveMode(modeId)}
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-all ${
                  active
                    ? m.accentClass
                    : 'border-slate-200/80 dark:border-slate-700/70 bg-slate-50/60 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {m.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Context Scope Selector */}
        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span className="font-medium text-slate-400 uppercase tracking-wider">Context</span>
          <div className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
            {scopes.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setActiveScope(sc.id)}
                className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                  activeScope === sc.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conversation Thread */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {activeBoard.chat.length === 0 ? (
          <div className="space-y-3 pt-2">
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3">
              <div className="text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                {modeMeta.label}
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                {modeMeta.description}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Quick Prompts
              </div>
              {modeMeta.quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => handleSend(qp)}
                  className="w-full rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-slate-800/60 px-3 py-2 text-left text-[11.5px] leading-snug text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition-colors"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        ) : (
          activeBoard.chat.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end animate-fade-in">
                  <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-slate-900 dark:bg-indigo-600 px-3 py-2 text-[12px] leading-relaxed text-white shadow-sm">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const msgMode = AGENT_MODES[msg.mode];
            return (
              <div key={msg.id} className="space-y-2 animate-fade-in">
                <div className="rounded-2xl rounded-tl-sm border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/75 dark:bg-slate-800/60 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {msgMode.shortLabel}
                    </span>
                    <span className="text-slate-400">
                      {msg.engine === 'gemini'
                        ? 'Gemini'
                        : msg.engine === 'proxy'
                          ? 'Proxy'
                          : 'Local'}
                      {typeof msg.contextNodeCount === 'number'
                        ? ` · ${msg.contextNodeCount} nodes`
                        : ''}
                    </span>
                  </div>

                  <p className="text-[12.5px] leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
                    {msg.content}
                  </p>

                  {msg.bullets && msg.bullets.length > 0 && (
                    <ul className="space-y-1.5 border-t border-slate-200/70 dark:border-slate-700/70 pt-2">
                      {msg.bullets.map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-[11.5px] leading-snug text-slate-700 dark:text-slate-200"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {msg.questions && msg.questions.length > 0 && (
                    <div className="space-y-1.5 border-t border-slate-200/70 dark:border-slate-700/70 pt-2">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                        CMO Pushback Questions
                      </div>
                      {msg.questions.map((q, i) => (
                        <div
                          key={i}
                          className="rounded-lg bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/60 px-2.5 py-1.5 text-[11.5px] leading-snug text-amber-950 dark:text-amber-100"
                        >
                          <span className="font-semibold mr-1">{i + 1}.</span>
                          {q}
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.mutations && msg.mutations.createNodes.length > 0 && (
                    <div className="border-t border-slate-200/70 dark:border-slate-700/70 pt-2.5 space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {msg.mutations.createNodes.map((cn) => (
                          <span
                            key={cn.tempId}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:text-slate-200"
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                CATEGORY_META[cn.category ?? 'insight'].dotColor
                              }`}
                            />
                            {cn.title}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplyToCanvas(msg.id)}
                        disabled={msg.mutations.applied}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[11.5px] font-semibold transition-all ${
                          msg.mutations.applied
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-default'
                            : 'bg-slate-900 text-white hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 shadow-sm'
                        }`}
                      >
                        {msg.mutations.applied ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Added to Canvas
                          </>
                        ) : (
                          <>
                            <PlusCircle className="h-3.5 w-3.5" />
                            {`Add ${msg.mutations.createNodes.length} Node${
                              msg.mutations.createNodes.length === 1 ? '' : 's'
                            } to Canvas`}
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {isGenerating && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-3 py-2.5 text-[12px] text-slate-600 dark:text-slate-300">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
            <span>Analysing {activeScope === 'board' ? 'board' : activeScope}…</span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-[11.5px] text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Prompt Composer */}
      <div className="border-t border-slate-200/75 dark:border-slate-800 p-3 pb-safe">
        <div className="relative rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={modeMeta.placeholder}
            rows={2}
            className="w-full resize-none bg-transparent px-3 pt-2.5 pb-9 text-[12.5px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none"
          />
          <div className="absolute bottom-2 left-2.5 right-2 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">
              Enter to send · Shift+Enter newline
            </span>
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || isGenerating}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-indigo-600 disabled:opacity-35 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors"
              title="Send prompt"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
