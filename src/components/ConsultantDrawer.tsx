import React, { useState } from 'react';
import { ExternalLink, Send, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { askConsultingAdvisor } from '../services/groundedAi';

const QUICK_PROMPTS = [
  'Which positioning white-space should a challenger target first?',
  'What pricing strategy works best during the Growth stage of PLC?',
  'Give me 3 sharp tips to defend ROI assumptions in a case competition Q&A.',
];

export const ConsultantDrawer: React.FC = () => {
  const {
    state,
    isAdvisorOpen,
    setIsAdvisorOpen,
    addAdvisorMessage,
    executionMode,
  } = useWorkspace();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAdvisorOpen) return null;

  const activeCompany = state.companyDossier?.companyName || state.positioningGrid?.industry || 'General Strategy';

  const sendQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || loading) return;

    addAdvisorMessage({
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setInput('');
    setLoading(true);

    const reply = await askConsultingAdvisor(trimmed, `Active focus: ${activeCompany}`);

    addAdvisorMessage({
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      mode: reply.mode,
      sources: reply.sources,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" role="dialog" aria-modal="true">
      <div className="w-full max-w-md mg-card h-full flex flex-col shadow-2xl border-l">
        <div
          style={{
            background: 'linear-gradient(135deg, var(--mg-hero-from), var(--mg-hero-to))',
          }}
          className="px-5 py-4 text-white flex items-center justify-between"
        >
          <div>
            <h2 className="font-display text-sm font-bold">Ask Marketing Advisor</h2>
            <p className="text-[11px] text-white/80 mt-0.5">
              Focus: {activeCompany} · {executionMode === 'live' ? 'Live Grounded AI' : 'Demo Mode'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAdvisorOpen(false)}
            aria-label="Close advisor drawer"
            className="p-1.5 rounded-md text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 mg-surface-alt border-b space-y-1.5">
          <div className="text-[11px] font-semibold">Suggested Consulting Questions</div>
          <div className="flex flex-col gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendQuestion(qp)}
                className="text-left text-xs mg-card rounded-md px-2.5 py-1.5 hover:opacity-85 transition-opacity"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.advisorHistory.map((msg) => (
            <div
              key={msg.id}
              className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                msg.role === 'user' ? 'text-white ml-6 border-transparent' : 'mg-card mr-4 border-t-2'
              }`}
              style={
                msg.role === 'user'
                  ? { backgroundColor: 'var(--mg-primary)' }
                  : { borderTopColor: 'var(--mg-primary)' }
              }
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-semibold text-[11px]">
                  {msg.role === 'user' ? 'You' : 'MarkeGuard Consultant'}
                </span>
                <span className="font-mono text-[10px] opacity-75 tabular-nums">
                  {msg.timestamp}
                </span>
              </div>
              <div className="whitespace-pre-line">{msg.text}</div>
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 pt-2 border-t flex flex-wrap gap-2" style={{ borderColor: 'var(--mg-border)' }}>
                  {msg.sources.map((s, idx) => (
                    <a
                      key={idx}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] underline opacity-80 hover:opacity-100"
                    >
                      <span>{s.title}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="p-3 rounded-md mg-surface-alt text-xs">
              Consulting live market benchmarks...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-4 border-t flex items-center gap-2"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a marketing, pricing, or case strategy question..."
            className="flex-1 h-10 px-3 text-xs mg-input rounded-md focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            style={{ background: 'linear-gradient(135deg, var(--mg-primary), var(--mg-accent))' }}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-white disabled:opacity-40"
            aria-label="Send"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
