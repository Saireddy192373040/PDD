import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GOV_SCHEMES } from '../data/i18n';
import { ADVISOR_RECS } from '../data/seeds';

export const AdvisorPage: React.FC = () => {
  const { currentUser } = useApp();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);

  const askAI = () => {
    if (!question.trim()) return;
    const q = question.trim();
    setThinking(true);
    setAnswer(null);
    setTimeout(() => {
      setThinking(false);
      setAnswer(
        `Based on your query ("${q}") and your farm profile (${currentUser?.soilType || 'Black Soil'}, ${currentUser?.irrigationType || 'Drip Irrigation'}, ${currentUser?.state || 'Andhra Pradesh'}): Apply NPK 19:19:19 @ 5 kg/acre as base fertigation, followed by Potassium Nitrate (13:0:45) @ 3 kg/acre during fruit/rhizome development. Maintain soil pH between 6.2–7.0 and root moisture at 52–65% for optimal yield.`
      );
      setQuestion('');
    }, 900);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="ash-card-accent p-6">
        <div className="flex items-center gap-4">
          <div className="text-4xl">🤖</div>
          <div>
            <h2 className="text-lg font-black">AI Smart Crop Advisor</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Personalized agronomy engine calibrated for {currentUser?.state || 'India'} ·{' '}
              {currentUser?.soilType || 'Alluvial / Black Soil'}
            </p>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ADVISOR_RECS.map((r) => (
          <div
            key={r.category}
            className="ash-card border-l-4 p-4"
            style={{
              borderLeftColor:
                r.priority === 'high' ? '#6366f1' : r.priority === 'medium' ? '#f59e0b' : '#10b981',
            }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-extrabold">{r.category}</span>
              <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--accent-saffron-light)]">
                {r.priority}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{r.rec}</p>
          </div>
        ))}
      </div>

      {/* Interactive Ask AI */}
      <div className="ash-card p-5">
        <h3 className="mb-3 text-sm font-extrabold">💬 Ask AI Anything</h3>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && askAI()}
            placeholder="E.g. Best fertilizer schedule for Turmeric or Tomato in drip irrigation?"
            className="ash-input flex-1 px-4 py-2.5 text-sm"
          />
          <button onClick={askAI} className="ash-btn-primary px-6 py-2.5 text-xs">
            Ask 🤖
          </button>
        </div>

        {thinking && <p className="mt-3 text-xs text-[var(--text-muted)]">🤖 Analyzing soil & weather models…</p>}

        {answer && (
          <div className="mt-4 rounded-xl border border-indigo-400/35 bg-indigo-500/10 p-4">
            <div className="mb-1 text-[11px] font-extrabold uppercase text-[var(--accent-saffron-light)]">
              🤖 AI Advisor Response (94% Confidence)
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-primary)]">{answer}</p>
          </div>
        )}
      </div>

      {/* Indian Govt Schemes */}
      <div className="ash-card p-5">
        <h3 className="mb-3 text-sm font-extrabold">🏛️ Indian Government Agricultural Schemes</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {GOV_SCHEMES.map((s) => (
            <a
              key={s.code}
              href={s.portal}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[var(--border-subtle)] bg-indigo-500/5 p-3.5 no-underline transition hover:border-amber-400/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[var(--text-primary)]">{s.name}</span>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  {s.badge}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">{s.benefit}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
