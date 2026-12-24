import { useState } from 'react';
import { ExternalLink, Lock, Send, ShieldAlert, Trash2 } from 'lucide-react';
import { RAG_PIPELINE_STAGES } from '@/src/lib/data/mlAndRag';
import { CREDIBLE_REFERENCES } from '@/src/lib/data/platform';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { StatusLabel } from '@/src/components/shared/StatusLabel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { cn } from '@/src/lib/utils/cn';

const SAMPLE_RESEARCH_QUESTIONS = [
  'How does fine needle aspiration cytology differ from core needle biopsy?',
  'Why is breast density relevant when interpreting screening mammograms?',
  'What distinguishes ductal carcinoma in situ from invasive ductal carcinoma?',
  'Why should WDBC cross-validation scores not be described as test accuracy?',
];

interface ChatMessage {
  id: string;
  role: 'user' | 'system-offline';
  text: string;
  timestamp: string;
}

export function RagAssistantView() {
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [draftQuery, setDraftQuery] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const activeStage = RAG_PIPELINE_STAGES[activeStageIdx];
  const targetSources = CREDIBLE_REFERENCES.filter((r) => r.id !== 'uci-wdbc');

  const submitQuery = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const seq = `${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${seq}`,
        role: 'user',
        text: trimmed,
        timestamp: nowLabel,
      },
      {
        id: `s-${seq}`,
        role: 'system-offline',
        text: 'Retrieval backend unavailable: POST /api/rag/query is not connected in this frontend build. No vector database, document index, or language model is running, so zero retrieved passages or citations were generated.',
        timestamp: nowLabel,
      },
    ]);
    setDraftQuery('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuery(draftQuery);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitQuery(draftQuery);
    }
  };

  return (
    <div className="space-y-14 pb-6">
      {/* Header */}
      <section className="space-y-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono-tabular">Module 07</span>
          <span aria-hidden="true">·</span>
          <span>Evidence-grounded literature synthesis</span>
          <span aria-hidden="true">·</span>
          <StatusLabel status="planned" />
        </div>

        <div className="max-w-3xl space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
            Medical RAG Assistant
          </h1>
          <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Interface prepared for future Retrieval-Augmented Generation backed by authoritative breast cancer references (WHO, NCI, NCBI). Retrieved passage evidence is kept structurally separate from explanatory synthesis.
          </p>
        </div>

        <div className="rounded-lg border border-amber-500/40 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10 p-4 max-w-4xl">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">Backend status — Not connected:</strong>{' '}
              No vector database, document corpus, or LLM API is attached to this interface. Submitting a question displays a real offline status notice rather than generating simulated answers or invented citations.
            </p>
          </div>
        </div>
      </section>

      {/* Dual-Pane Assistant Architecture Preview */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="Planned assistant workspace"
          title="Evidence-Grounded Query Layout"
          description="Demonstrates how future responses will separate verified retrieved passages from generated educational prose."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Chat Thread & Draft Input Pane */}
          <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6 flex flex-col justify-between space-y-5 min-h-[460px]">
            <div className="flex flex-1 flex-col space-y-4 min-h-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Research Query Thread
                  </h3>
                  <p className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                    POST /api/rag/query · Offline preview
                  </p>
                </div>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Clear thread</span>
                  </button>
                )}
              </div>

              {/* Conversation Thread */}
              <div className="flex-1 overflow-y-auto space-y-3 rounded-md border border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#070D19] p-4 min-h-[210px] max-h-[340px]">
                {messages.length === 0 ? (
                  <div className="flex h-full min-h-[175px] flex-col items-center justify-center text-center space-y-3 px-2">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      No messages in this session yet
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
                      Submit a research question or pick a suggested prompt below to inspect how user queries and backend availability states appear. Zero fake answers are produced.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) =>
                    msg.role === 'user' ? (
                      <div key={msg.id} className="flex flex-col items-end space-y-1">
                        <div className="max-w-[85%] rounded-lg bg-teal-700 dark:bg-teal-600 px-3.5 py-2.5 text-xs leading-relaxed text-white">
                          {msg.text}
                        </div>
                        <span className="font-mono-tabular text-[10px] text-slate-500">
                          You · {msg.timestamp}
                        </span>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex flex-col items-start space-y-1">
                        <div className="max-w-[90%] rounded-lg border border-amber-500/40 bg-amber-50/80 dark:border-amber-500/30 dark:bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200 flex items-start gap-2.5">
                          <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                          <span>{msg.text}</span>
                        </div>
                        <span className="font-mono-tabular text-[10px] text-slate-500">
                          RAG status notice · {msg.timestamp} · 0 citations
                        </span>
                      </div>
                    ),
                  )
                )}
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Suggested educational questions:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_RESEARCH_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setDraftQuery(q)}
                      className="rounded-md border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-left text-[11px] text-slate-600 hover:border-teal-600/60 hover:text-slate-900 dark:text-slate-400 dark:hover:border-teal-500/50 dark:hover:text-slate-100 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
              <label htmlFor="rag-query-input" className="sr-only">
                Draft educational question
              </label>
              <textarea
                id="rag-query-input"
                rows={2}
                value={draftQuery}
                onChange={(e) => setDraftQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a breast biology, pathology, or ML methodology question..."
                className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070D19] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/60 resize-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Enter to send · Educational scope only
                </p>
                <button
                  type="submit"
                  disabled={!draftQuery.trim()}
                  className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 disabled:opacity-45 disabled:cursor-not-allowed dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 transition-colors whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send to assistant</span>
                </button>
              </div>
            </form>
          </div>

          {/* Retrieved Evidence Pane */}
          <div className="lg:col-span-5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/50 dark:bg-[#0A1220] p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                Retrieved evidence pane (awaiting backend)
              </p>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Source Passages &amp; Verification
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                When the Python RAG service is deployed, ranked passages with document titles, section headers, and excerpt references will appear in this dedicated pane—strictly separated from the generated summary—so every claim can be audited or rejected if evidence is insufficient.
              </p>
            </div>

            <div className="border-t border-slate-300/70 dark:border-slate-800 pt-4 space-y-2">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Target authoritative corpus
              </p>
              <ul className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {targetSources.map((src) => (
                  <li key={src.id} className="py-2.5 first:pt-1 last:pb-0">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400"
                    >
                      <span>{src.organization}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 10-Stage RAG Pipeline */}
      <section className="space-y-6">
        <SectionHeader
          index="02"
          kicker="Planned retrieval architecture"
          title="Ten-Stage Medical RAG Pipeline"
          description="Select any step below to inspect its role and resulting artifact in the planned Python retrieval backend."
        />

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-5 divide-x divide-y divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800">
            {RAG_PIPELINE_STAGES.map((stage, idx) => {
              const isSelected = idx === activeStageIdx;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  aria-pressed={isSelected}
                  className={cn(
                    'flex flex-col items-start gap-1 px-4 py-3.5 text-left transition-colors',
                    isSelected
                      ? 'bg-teal-50/80 dark:bg-teal-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40',
                  )}
                >
                  <span className="font-mono-tabular text-[11px] text-teal-700 dark:text-teal-400">
                    {stage.step}
                  </span>
                  <span className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-snug">
                    {stage.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="p-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                Stage {activeStage.step} of 10
              </p>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                {activeStage.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {activeStage.description}
              </p>
            </div>
            <div className="shrink-0 sm:text-right space-y-1">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Output artifact
              </p>
              <p className="font-mono-tabular text-xs text-teal-700 dark:text-teal-400">
                {activeStage.technicalArtifact}
              </p>
            </div>
          </div>
        </div>
      </section>

      <ResearchDisclaimer compact />
    </div>
  );
}
