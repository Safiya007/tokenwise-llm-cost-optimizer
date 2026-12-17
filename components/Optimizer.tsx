'use client';

import { useEffect, useMemo, useState } from 'react';
import { MODELS, PROVIDERS } from '@/lib/models';
import { calculateReport } from '@/lib/cost-engine';
import type { Workload, Report } from '@/lib/types';

const blank = (): Workload => ({
  provider: 'OpenAI',
  modelId: 'gpt-6.2-sol',
  requestsPerMonth: 40000,
  inputTokens: 1800,
  outputTokens: 350,
  taskType: 'chat',
  quality: 'good enough is fine',
  repeatedPrefixPct: 35,
  batchablePct: 15,
  inferredFields: [],
});

const money = (n: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);

export default function Optimizer() {
  const [rows, setRows] = useState<Workload[]>([blank()]);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [spendBand, setSpendBand] = useState('');
  const [leadMsg, setLeadMsg] = useState('');

  const preview = useMemo(() => calculateReport(rows), [rows]);

  useEffect(() => {
    try {
      const v = localStorage.getItem('tokenwise-workloads');
      if (v) {
        const parsed = JSON.parse(v);
        if (Array.isArray(parsed) && parsed.length) {
          setRows(parsed);
        }
      }
    } catch {
      // Ignore invalid local storage data.
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tokenwise-workloads', JSON.stringify(rows));
  }, [rows]);

  function update(i: number, key: keyof Workload, value: unknown) {
    setRows((old) =>
      old.map((r, n) => (n === i ? { ...r, [key]: value } : r))
    );
    setReport(null);
  }

  async function parseDescription() {
    setBusy(true);
    setNotice('');

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? 'AI intake unavailable');
      }

      setRows(data.workloads);
      setNotice(
        'AI extracted these fields. Review and edit them before calculating. Inferred values are marked.'
      );
    } catch (e) {
      setNotice(
        (e as Error).message + ' Manual entry is ready below.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function createReport() {
    setBusy(true);
    setNotice('');

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workloads: rows }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      setReport(data.report);
      setNotice(data.message ?? 'Report calculated.');
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function add() {
    if (rows.length < 10) {
      setRows((old) => [...old, blank()]);
    }
  }

  return (
    <main className="shell">
      <header className="top">
        <a className="brand" href="#top">
          <span className="brand-icon">T</span> tokenwise
        </a>
        <span className="tag">LLM COST INTELLIGENCE</span>
        <a className="top-link" href="#how">
          How it works ↗
        </a>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow">
          <span className="pulse" /> FREE LLM SPEND AUDIT
        </div>
        <h1>
          Your AI bill is
          <br />
          <em>probably too high.</em>
        </h1>
        <p className="sub">
          Find the cheapest models that can handle your workload. See what
          caching, batch pricing and smarter routing could save.
        </p>
        <div className="hero-proof">
          <span>✓ No login required</span>
          <span>✓ Transparent math</span>
          <span>✓ Shareable report</span>
        </div>
      </section>

      <section className="workspace">
        <div className="section-head">
          <div>
            <div className="step">01 / DESCRIBE YOUR WORKLOAD</div>
            <h2>Start with a rough description</h2>
          </div>
          <span className="optional">AI-assisted · optional</span>
        </div>

        <div className="intake">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Example: We run a customer support bot on GPT-5.2, around 40k chats a month. Each request has a long system prompt, about 1,800 input tokens and 350 output tokens. We also run a nightly ticket tagging job for 200k tickets..."
          />
          <button
            className="secondary"
            disabled={busy || !description.trim()}
            onClick={parseDescription}
          >
            {busy ? 'Working…' : '✳ Structure with AI'}
          </button>
        </div>

        <p className="hint">
          AI suggestions are estimates. Review every extracted value before
          calculating. If AI is unavailable, use the manual form.
        </p>

        <div className="section-head manual-head">
          <div>
            <div className="step">02 / REVIEW YOUR INPUTS</div>
            <h2>Workload lines</h2>
          </div>
          <button
            className="add"
            onClick={add}
            disabled={rows.length >= 10}
          >
            ＋ Add workload
          </button>
        </div>

        {rows.map((r, i) => (
          <article className="workload" key={i}>
            <div className="workload-title">
              <b>Workload {String(i + 1).padStart(2, '0')}</b>
              <button
                className="remove"
                onClick={() =>
                  setRows((old) => old.filter((_, n) => n !== i))
                }
                disabled={rows.length === 1}
              >
                Remove
              </button>
            </div>

            {r.inferredFields?.length > 0 && (
              <p className="inferred">
                ✳ AI inferred: {r.inferredFields.join(', ')} — please verify
                these values.
              </p>
            )}

            <div className="fields">
              <label>
                Provider
                <select
                  value={r.provider}
                  onChange={(e) => {
                    const p = e.target.value;
                    const first = MODELS.find((m) => m.provider === p)!;
                    update(i, 'provider', p);
                    update(i, 'modelId', first.id);
                  }}
                >
                  {PROVIDERS.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>

              <label>
                Current model
                <select
                  value={r.modelId}
                  onChange={(e) => update(i, 'modelId', e.target.value)}
                >
                  {MODELS.filter((m) => m.provider === r.provider).map(
                    (m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    )
                  )}
                </select>
              </label>

              <label>
                Requests / month
                <input
                  type="number"
                  min="1"
                  value={r.requestsPerMonth}
                  onChange={(e) =>
                    update(i, 'requestsPerMonth', Number(e.target.value))
                  }
                />
              </label>

              <label>
                Input tokens / request
                <input
                  type="number"
                  min="0"
                  value={r.inputTokens}
                  onChange={(e) =>
                    update(i, 'inputTokens', Number(e.target.value))
                  }
                />
              </label>

              <label>
                Output tokens / request
                <input
                  type="number"
                  min="0"
                  value={r.outputTokens}
                  onChange={(e) =>
                    update(i, 'outputTokens', Number(e.target.value))
                  }
                />
              </label>

              <label>
                Task type
                <select
                  value={r.taskType}
                  onChange={(e) => update(i, 'taskType', e.target.value)}
                >
                  {[
                    'chat',
                    'classification/extraction',
                    'summarisation',
                    'code generation',
                    'RAG/Q&A',
                    'agentic/multi-step',
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label>
                Quality requirement
                <select
                  value={r.quality}
                  onChange={(e) => update(i, 'quality', e.target.value)}
                >
                  {[
                    'must stay frontier',
                    'good enough is fine',
                    'cheapest that works',
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label>
                Repeated input prefix (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={r.repeatedPrefixPct}
                  onChange={(e) =>
                    update(i, 'repeatedPrefixPct', Number(e.target.value))
                  }
                />
              </label>

              <label>
                Can wait up to 24h (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={r.batchablePct}
                  onChange={(e) =>
                    update(i, 'batchablePct', Number(e.target.value))
                  }
                />
              </label>
            </div>
          </article>
        ))}

        <div className="estimate">
          <div>
            <span className="muted">CURRENT ESTIMATED MONTHLY SPEND</span>
            <strong>{money(preview.currentMonthly)}</strong>
          </div>
          <div>
            <span className="muted">POTENTIAL MONTHLY SAVINGS</span>
            <strong className="green">
              {money(preview.monthlySavings)}
            </strong>
          </div>
          <button
            className="primary"
            onClick={createReport}
            disabled={busy}
          >
            {busy ? 'Calculating…' : 'Calculate my savings →'}
          </button>
        </div>

        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}

        {report && (
          <section className="results" id="results">
            <div className="step">03 / YOUR COST OPTIMIZATION REPORT</div>
            <h2>Your AI spend, reimagined.</h2>

            <div className="metrics">
              <div>
                <span>Current monthly</span>
                <b>{money(report.currentMonthly)}</b>
              </div>
              <div>
                <span>Optimized monthly</span>
                <b>{money(report.optimizedMonthly)}</b>
              </div>
              <div className="highlight">
                <span>Annual savings</span>
                <b>{money(report.annualSavings)}</b>
              </div>
            </div>

            <div className="result-list">
              {report.lines.map((line, i) => (
                <div className="result-line" key={i}>
                  <div>
                    <b>{line.workload.modelId}</b>
                    <p>{line.reason}</p>
                    <small>
                      Recommended: {line.recommended.name} ·{' '}
                      {line.recommended.tier} tier
                    </small>
                  </div>
                  <strong>
                    {money(line.currentCost - line.optimizedCost)} saved / mo
                  </strong>
                </div>
              ))}
            </div>

            <div className="lever-list">
              <h3>Where savings come from</h3>
              {report.totalLevers.map((l) => (
                <div className="lever" key={l.name}>
                  <span>{l.name}</span>
                  <b>{money(l.savings)}</b>
                </div>
              ))}
            </div>

            <div className="chart-block">
              <h3>Savings contribution by lever</h3>
              {report.totalLevers.map((l) => (
                <div className="bar-row" key={l.name}>
                  <span>{l.name}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${
                          report.monthlySavings
                            ? Math.max(
                                0,
                                Math.min(
                                  100,
                                  (l.savings / report.monthlySavings) * 100
                                )
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <b>{money(l.savings)}</b>
                </div>
              ))}
            </div>

            <div className="option-block">
              <h3>Top model options per workload</h3>
              {report.lines.map((line, i) => (
                <div className="option-group" key={i}>
                  <b>
                    Workload {i + 1} · {line.workload.taskType}
                  </b>
                  <div className="option-grid">
                    {line.options.map((m) => (
                      <div className="option-card" key={m.id}>
                        <span>{m.tier.toUpperCase()}</span>
                        <b>{m.name}</b>
                        <strong>
                          {money(
                            line.workload.requestsPerMonth *
                              (line.workload.inputTokens * m.input +
                                line.workload.outputTokens * m.output) /
                              1_000_000
                          )}{' '}
                          / mo
                        </strong>
                        <small>
                          {m.tier === 'frontier'
                            ? 'Higher capability; higher cost potential.'
                            : m.tier === 'mid'
                              ? 'Balanced capability and spend.'
                              : 'Lowest-tier candidate; validate accuracy carefully.'}
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {report.monthlySavings > 1000 ? (
              <div className="meterline-callout">
                <b>Saving over $1,000/month?</b>
                <p>
                  Meterline may help capture additional savings through
                  committed API capacity. The 20% discount shown here is an
                  assignment assumption, not a quote.
                </p>
                <a
                  href="https://www.linkedin.com/company/credexmarketplace/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Learn about Meterline ↗
                </a>
              </div>
            ) : report.monthlySavings < 50 ? (
              <p className="small-savings">
                Your current setup appears relatively efficient. We
                won&apos;t invent savings. Recheck when your model mix or API
                prices change.
              </p>
            ) : null}
<button
  className="primary"
  onClick={async () => {
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workloads: rows }),
      });

      const d = await res.json();

      if (!res.ok || !d.report) {
        throw new Error(d.error || 'Report generation failed');
      }

      const url = location.origin + '/report/' + d.report.id;

      try {
        if (navigator.clipboard?.writeText && window.isSecureContext) {
          await navigator.clipboard.writeText(url);
        } else {
          const textArea = document.createElement('textarea');
          textArea.value = url;
          textArea.style.position = 'fixed';
          textArea.style.left = '-9999px';
          document.body.appendChild(textArea);
          textArea.select();

          const copied = document.execCommand('copy');
          document.body.removeChild(textArea);

          if (!copied) throw new Error('Copy failed');
        }

        setNotice(
          'Share URL copied. Persistent sharing requires Supabase configuration.'
        );
      } catch {
        setNotice('Report created. Copy this link manually: ' + url);
      }
    } catch (error) {
      console.error(error);
      setNotice('Unable to generate report. Please try again.');
    }
  }}
>
  Copy share report link ↗
</button>


            <div className="lead-box">
              <h3>Save this report to your inbox</h3>

              <div className="lead-row">
                <input
                  aria-label="Email address"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <button
                  className="secondary"
                  onClick={async () => {
                    try {
                      const url =
                        location.origin + '/report/' + report.id;

                      const res = await fetch('/api/leads', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                          email,
                          company,
                          role,
                          spendBand,
                          reportId: report.id,
                          reportUrl: url,
                        }),
                      });

                      const d = await res.json();

                      setLeadMsg(
                        res.ok
                          ? 'Report saved. Check your inbox if email delivery is configured.'
                          : d.error
                      );
                    } catch {
                      setLeadMsg('Could not save your report.');
                    }
                  }}
                >
                  Email my report
                </button>
              </div>

              <div className="lead-extra">
                <input
                  aria-label="Company name optional"
                  placeholder="Company (optional)"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />

                <input
                  aria-label="Role optional"
                  placeholder="Role (optional)"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />

                <select
                  aria-label="Monthly LLM spend optional"
                  value={spendBand}
                  onChange={(e) => setSpendBand(e.target.value)}
                >
                  <option value="">Monthly LLM spend (optional)</option>
                  <option>$0–$500</option>
                  <option>$500–$1,000</option>
                  <option>$1,000–$5,000</option>
                  <option>$5,000–$20,000</option>
                  <option>$20,000+</option>
                </select>
              </div>

              {leadMsg && <p className="notice">{leadMsg}</p>}
            </div>

            <p className="disclaimer">
              Estimates use published token rates and explicit assumptions.
              Model quality is workload-dependent; run evaluations before
              changing production routing. The 20% Meterline commitment
              discount is illustrative.
            </p>
          </section>
        )}
      </section>

      <section className="bottom" id="how">
        <div>
          <div className="step">THE METHOD</div>
          <h2>
            Lower costs.
            <br />
            Keep the quality bar.
          </h2>
        </div>
        <p>
          TokenWise compares published model rates, then estimates the impact
          of prompt caching, batch pricing and routing. We keep the arithmetic
          deterministic so you can inspect every assumption.
        </p>
      </section>

      <footer>
        <a className="brand" href="#top">
          <span className="brand-icon">T</span> tokenwise
        </a>
        <span>
          Independent estimates · USD · Pricing snapshot needs verification
        </span>
        <span>Built for teams shipping with AI.</span>
      </footer>
    </main>
  );
}
