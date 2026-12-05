import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { askAiConsultant } from '../services/aiEngine';
import { ProvenanceBadge } from './EpistemicBadges';

const QUICK_PROMPTS = [
  'Should we match VeloceCloud’s pricing shift or hold list price?',
  'Which pending approval asset creates the fastest Q1 pipeline lift?',
  'Summarize top switching triggers across our monitored competitors.',
];

export const ConsultantDrawer: React.FC = () => {
  const {
    state,
    isConsultantOpen,
    setIsConsultantOpen,
    addConsultantMessage,
    executionMode,
  } = useWorkspace();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isConsultantOpen) return null;

  const pendingCount = state.approvals.filter((a) => a.status === 'Pending Review').length;

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const now = new Date().toISOString().slice(11, 16) + ' UTC';
    addConsultantMessage({
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      provenance: 'User Input',
      timestamp: now,
    });
    setInput('');
    setLoading(true);

    const reply = await askAiConsultant(trimmed, {
      company: state.companyContext,
      signals: state.signals,
      pendingApprovals: pendingCount,
    });

    addConsultantMessage({
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      mode: reply.mode,
      provenance: reply.mode === 'live' ? 'Inference' : 'Simulation',
      timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
    });
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" role="dialog" aria-modal="true">
      <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              Ask AI Consultant
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Grounded in {state.companyContext.companyName} ·{' '}
              {executionMode === 'live' ? 'Live Gemini 2.5 Flash' : 'Demo Simulation'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsConsultantOpen(false)}
            aria-label="Close consultant drawer"
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Prompts */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-600">Suggested Executive Prompts</div>
          <div className="flex flex-col gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendQuestion(qp)}
                className="text-left text-xs text-slate-700 bg-white border border-slate-200 rounded px-2.5 py-1.5 hover:border-slate-400 transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.consultantHistory.map((msg) => (
            <div
              key={msg.id}
              className={`p-3.5 rounded-md border text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-slate-900 text-white border-slate-900 ml-6'
                  : 'bg-white text-slate-800 border-slate-200 mr-4'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-semibold text-[11px]">
                  {msg.role === 'user' ? 'Marketing Lead' : 'MarkeGuard Advisor'}
                </span>
                <div className="flex items-center gap-1.5">
                  {msg.provenance && msg.role === 'assistant' && (
                    <ProvenanceBadge tag={msg.provenance} />
                  )}
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      msg.role === 'user' ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
              <div className="whitespace-pre-line">{msg.text}</div>
            </div>
          ))}
          {loading && (
            <div className="p-3 rounded-md border border-slate-200 bg-slate-50 text-xs text-slate-600">
              Synthesizing signal evidence and margin guardrails...
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about competitor shifts, pricing, or ads..."
            className="flex-1 h-10 px-3 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors"
            aria-label="Send question"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
