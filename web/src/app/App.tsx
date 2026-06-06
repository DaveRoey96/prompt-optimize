import React, { useState, useCallback } from 'react';
import {
  optimizePrompt,
  scorePrompt,
  analyzePrompt,
  detectTaskType,
  ALL_STRATEGIES,
} from '../lib/engine.js';
import type { OptimizeResult, PromptScore, Finding } from '../lib/engine.js';

function ScoreBar({ label, value }: { label: string; value: number }) {
  const pct = Math.round(value * 100);
  const color = value >= 0.6 ? 'var(--green)' : value >= 0.4 ? 'var(--yellow)' : 'var(--red)';
  return (
    <div className="score-card">
      <div className="label">{label}</div>
      <div className="value" style={{ color }}>{pct}%</div>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function FindingItem({ finding }: { finding: Finding }) {
  const icon = finding.severity === 'critical' ? '\u{1F534}' : finding.severity === 'warning' ? '\u{1F7E1}' : '\u{1F535}';
  return (
    <div className={`finding ${finding.severity}`}>
      <span className="icon">{icon}</span>
      <div>
        <strong>[{finding.dimension}]</strong> {finding.message}
        <div className="dim">&rarr; {finding.suggestion}</div>
      </div>
    </div>
  );
}

const EXAMPLE_PROMPTS = [
  'write a blog post about AI',
  'help me with my code',
  'classify these emails as spam or not spam',
  'translate this to chinese',
  'summarize the article about climate change',
];

export function App() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<OptimizeResult | null>(null);
  const [liveScore, setLiveScore] = useState<PromptScore | null>(null);
  const [enabledStrategies, setEnabledStrategies] = useState<Set<string>>(new Set(ALL_STRATEGIES.map(s => s.id)));
  const [loading, setLoading] = useState(false);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    if (val.trim().length > 5) {
      setLiveScore(scorePrompt(val));
    } else {
      setLiveScore(null);
    }
    setResult(null);
  }, []);

  const handleOptimize = useCallback(async () => {
    if (!input.trim()) return;
    setLoading(true);
    // Small delay for UX feedback
    await new Promise(r => setTimeout(r, 300));
    const res = await optimizePrompt(input, enabledStrategies);
    setResult(res);
    setLoading(false);
  }, [input, enabledStrategies]);

  const toggleStrategy = (id: string) => {
    setEnabledStrategies(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const loadExample = (prompt: string) => {
    setInput(prompt);
    setLiveScore(scorePrompt(prompt));
    setResult(null);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="app">
      <header>
        <h1>Prompt Optimize</h1>
        <span className="badge">v0.1</span>
        <span className="subtitle">Make your LLM prompts more effective</span>
      </header>

      <div className="controls">
        <button className="primary" onClick={handleOptimize} disabled={loading || !input.trim()}>
          {loading ? 'Optimizing...' : 'Optimize'}
        </button>
        <select onChange={e => { if (e.target.value) loadExample(e.target.value); e.target.value = ''; }}>
          <option value="">Load example...</option>
          {EXAMPLE_PROMPTS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="section-title">Enabled Strategies</div>
      <div className="strategies-list">
        {ALL_STRATEGIES.map(s => (
          <span
            key={s.id}
            className={`strategy-chip ${enabledStrategies.has(s.id) ? 'active' : ''}`}
            onClick={() => toggleStrategy(s.id)}
            title={s.description}
          >
            {s.name}
          </span>
        ))}
      </div>

      <div className="main-grid" style={{ marginTop: 20 }}>
        <div className="card">
          <h2>Input Prompt</h2>
          <textarea
            value={input}
            onChange={handleInputChange}
            placeholder="Enter your prompt here..."
          />
          {liveScore && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Live score: {Math.round(liveScore.overall * 100)}% | Detected: {detectTaskType(input)}
              </div>
            </div>
          )}
        </div>
        <div className="card">
          <h2>Optimized Output</h2>
          <div className="output-area">
            {result ? result.optimized : <span style={{ color: 'var(--text-muted)' }}>Optimized prompt will appear here...</span>}
          </div>
          {result && (
            <button className="copy-btn" onClick={() => copyToClipboard(result.optimized)}>
              Copy
            </button>
          )}
        </div>
      </div>

      {result && (
        <>
          <div className="section-title">Score Comparison</div>
          <div className="score-grid">
            <ScoreBar label="Overall" value={result.afterScore.overall} />
            <ScoreBar label="Clarity" value={result.afterScore.clarity} />
            <ScoreBar label="Specificity" value={result.afterScore.specificity} />
            <ScoreBar label="Structure" value={result.afterScore.structure} />
            <ScoreBar label="Context" value={result.afterScore.context} />
            <ScoreBar label="Constraints" value={result.afterScore.constraints} />
          </div>

          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 16 }}>
            Improvement: <span style={{ color: result.improvementScore > 0 ? 'var(--green)' : 'var(--red)' }}>
              {result.improvementScore > 0 ? '+' : ''}{(result.improvementScore * 100).toFixed(1)}%
            </span>
            {' | '}Task type: <strong>{result.taskType}</strong>
          </div>

          {result.steps.length > 0 && (
            <>
              <div className="section-title">Strategies Applied</div>
              <div className="steps-list">
                {result.steps.map((step, i) => (
                  <div key={i} className="step-item">
                    <div className="step-name">
                      {ALL_STRATEGIES.find(s => s.id === step.strategyId)?.name ?? step.strategyId}
                      {' '}<span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.8rem' }}>
                        ({Math.round(step.confidence * 100)}% confidence)
                      </span>
                    </div>
                    {step.changes.map((c, j) => (
                      <div key={j} className="step-change">- {c}</div>
                    ))}
                  </div>
                ))}
              </div>
            </>
          )}

          {result.findings.length > 0 && (
            <>
              <div className="section-title">Diagnostic Findings</div>
              <div className="findings">
                {result.findings.map((f, i) => <FindingItem key={i} finding={f} />)}
              </div>
            </>
          )}

          {result.suggestions.length > 0 && (
            <>
              <div className="section-title">Additional Suggestions</div>
              <div className="suggestions">
                {result.suggestions.map((s, i) => (
                  <div key={i} className="suggestion">&bull; {s}</div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
