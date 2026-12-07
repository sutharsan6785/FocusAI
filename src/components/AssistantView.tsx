import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import type { AiMessage, WorkspaceState } from '../types/daymark';
import { formatPrettyDate, uid } from '../utils/dates';
import { buildAssistantContext } from '../utils/productivity';

interface AssistantViewProps {
  state: WorkspaceState;
  onAppendMessages: (msgs: AiMessage[]) => void;
  onApplyProposal: (messageId: string) => void;
  onClearChat: () => void;
}

const STARTER_PROMPTS = [
  'Tomorrow I need to study programming, complete my assignment, and attend a meeting.',
  'Summarize my day and recommend the best priority order for my pending tasks.',
  'Analyze my weekly productivity and suggest how I can manage my time better.',
  'Remind me to submit my project summary tomorrow at 4:00 PM.',
];

export function AssistantView({
  state,
  onAppendMessages,
  onApplyProposal,
  onClearChat,
}: AssistantViewProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.aiMessages, isLoading]);

  const submitPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: AiMessage = {
      id: uid('msg'),
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    onAppendMessages([userMsg]);
    setInput('');
    setLastFailedPrompt(null);
    setIsLoading(true);

    try {
      const context = buildAssistantContext(state);
      const history = state.aiMessages
        .filter((m) => !m.isError)
        .slice(-6)
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history,
          context,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to process your request right now.');
      }

      const aiMsg: AiMessage = {
        id: uid('msg'),
        role: 'assistant',
        text: data.reply || 'Here is what I recommend.',
        proposedTasks: Array.isArray(data.proposedTasks) ? data.proposedTasks : [],
        proposedEvents: Array.isArray(data.proposedEvents) ? data.proposedEvents : [],
        proposedReminders: Array.isArray(data.proposedReminders)
          ? data.proposedReminders
          : [],
        applied: false,
        timestamp: new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      onAppendMessages([aiMsg]);
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error
          ? err.message
          : 'Unable to reach the assistant right now. Please try again.';
      setLastFailedPrompt(trimmed);
      onAppendMessages([
        {
          id: uid('msg'),
          role: 'assistant',
          text: errMessage,
          isError: true,
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitPrompt(input);
  };

  const pendingCount = state.tasks.filter((t) => !t.completed).length;
  const activeReminders = state.reminders.filter((r) => !r.completed).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] gap-6 items-start">
      {/* Main Chat Panel */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] flex flex-col h-[calc(100vh-148px)] min-h-[520px] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Personal AI Productivity Companion
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Natural-language scheduling, task prioritization, and daily summaries
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClearChat}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            Reset chat
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.aiMessages.map((msg) => {
            const totalProposed =
              (msg.proposedTasks?.length ?? 0) +
              (msg.proposedEvents?.length ?? 0) +
              (msg.proposedReminders?.length ?? 0);

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : msg.isError
                      ? 'bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200'
                      : 'bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.isError && (
                    <div className="flex items-center gap-2 font-medium text-xs mb-1.5 text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      Assistant unavailable
                    </div>
                  )}
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.isError && lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => void submitPrompt(lastFailedPrompt)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:underline"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Try again
                    </button>
                  )}

                  {/* Structured Proposed Schedule Card */}
                  {totalProposed > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700/80 space-y-3">
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        Suggested Workspace Additions ({totalProposed})
                      </p>

                      {msg.proposedTasks && msg.proposedTasks.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Tasks
                          </p>
                          {msg.proposedTasks.map((t, i) => (
                            <div
                              key={i}
                              className="text-xs flex items-baseline justify-between gap-3 py-1.5 px-2.5 rounded-md bg-white dark:bg-[#10182B] border border-slate-200/80 dark:border-slate-800"
                            >
                              <span className="font-medium text-slate-900 dark:text-slate-100">
                                {t.title}
                              </span>
                              <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                                {formatPrettyDate(t.dueDate)} {t.dueTime} · {t.priority}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {msg.proposedEvents && msg.proposedEvents.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Calendar Blocks
                          </p>
                          {msg.proposedEvents.map((ev, i) => (
                            <div
                              key={i}
                              className="text-xs flex items-baseline justify-between gap-3 py-1.5 px-2.5 rounded-md bg-white dark:bg-[#10182B] border border-slate-200/80 dark:border-slate-800"
                            >
                              <span className="font-medium text-slate-900 dark:text-slate-100">
                                {ev.title}
                              </span>
                              <span className="font-mono tabular-nums text-[11px] text-indigo-600 dark:text-indigo-400 shrink-0">
                                {formatPrettyDate(ev.date)} {ev.startTime}–{ev.endTime}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {msg.proposedReminders && msg.proposedReminders.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Reminders
                          </p>
                          {msg.proposedReminders.map((r, i) => (
                            <div
                              key={i}
                              className="text-xs flex items-baseline justify-between gap-3 py-1.5 px-2.5 rounded-md bg-white dark:bg-[#10182B] border border-slate-200/80 dark:border-slate-800"
                            >
                              <span className="font-medium text-slate-900 dark:text-slate-100">
                                {r.title}
                              </span>
                              <span className="font-mono tabular-nums text-[11px] text-emerald-600 dark:text-emerald-400 shrink-0">
                                {formatPrettyDate(r.date)} {r.time}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {msg.applied ? (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 pt-1">
                          <Check className="w-3.5 h-3.5" />
                          Added to your workspace
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onApplyProposal(msg.id)}
                          className="mt-1 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
                        >
                          Add All to Workspace
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                  {msg.timestamp}
                </span>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 py-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" />
              Organizing your schedule and workspace context...
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
        >
          <label htmlFor="ai-assistant-input" className="sr-only">
            Ask Daymark AI Assistant
          </label>
          <input
            id="ai-assistant-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="Describe your plans, ask for priorities, or request a daily summary..."
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1222] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#0B1222] focus:border-indigo-500 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </form>
      </section>

      {/* Right Context & Quick Prompts Sidebar */}
      <aside className="space-y-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Suggested Prompts
          </h3>
          <div className="space-y-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => void submitPrompt(prompt)}
                className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1222] hover:border-indigo-400 dark:hover:border-indigo-500 text-xs text-slate-700 dark:text-slate-200 leading-relaxed transition-colors disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Connected Workspace Context
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            The assistant reviews your live workspace before making suggestions so proposed time
            blocks avoid existing commitments.
          </p>
          <dl className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Pending tasks</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                {pendingCount}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Scheduled events</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                {state.events.length}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Active reminders</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                {activeReminders}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Work hours</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                {state.user.workStart}–{state.user.workEnd}
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
