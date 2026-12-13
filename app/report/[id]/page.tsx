
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminDb } from '@/lib/supabase';
import type { Report } from '@/lib/types';

async function load(id: string): Promise<Report | null> {
  const db = getAdminDb();
  if (!db) return null;

  const { data, error } = await db
    .from('reports')
    .select('public_data')
    .eq('id', id)
    .single();

  if (error || !data) return null;

  return data.public_data as Report;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await load(id);

  if (!report) return { title: 'TokenWise report' };

  const savings = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(report.annualSavings);

  const image = `/api/og?savings=${encodeURIComponent(savings)}`;

  return {
    title: `${savings} potential annual LLM savings | TokenWise`,
    description: 'A shareable LLM cost optimization report.',
    openGraph: {
      title: `${savings} potential annual savings`,
      description: 'See this LLM cost optimization report.',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${savings} potential annual savings`,
      images: [image],
    },
  };
}

export default async function PublicReport({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await load(id);

  if (!report) notFound();

  const money = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <main
      style={{
        maxWidth: 850,
        margin: '70px auto',
        padding: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#15231f',
      }}
    >
      <Link
        href="/"
        style={{
          color: '#16734a',
          fontWeight: 700,
          textDecoration: 'none',
        }}
      >
        TOKENWISE
      </Link>

      <p
        style={{
          fontSize: 11,
          letterSpacing: 2,
          color: '#68756f',
          marginTop: 35,
        }}
      >
        PUBLIC OPTIMIZATION REPORT
      </p>

      <h1 style={{ fontSize: 42, marginBottom: 10 }}>
        A smarter way to spend on AI.
      </h1>

      <p style={{ color: '#68756f' }}>
        This report shows workload volumes and estimated savings. No email or
        company information is included.
      </p>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 12,
          margin: '30px 0',
        }}
      >
        {[
          ['Current monthly', report.currentMonthly],
          ['Optimized monthly', report.optimizedMonthly],
          ['Annual savings', report.annualSavings],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            style={{
              padding: 18,
              background: '#f0f5f0',
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: 12, color: '#68756f' }}>{label}</div>
            <strong
              style={{
                display: 'block',
                fontSize: 25,
                marginTop: 12,
              }}
            >
              {money(Number(value))}
            </strong>
          </div>
        ))}
      </section>

      <h2>Workload breakdown</h2>

      {report.lines.map((line, i) => (
        <article
          key={i}
          style={{
            padding: '18px 0',
            borderBottom: '1px solid #e1e7e2',
          }}
        >
          <b>
            {line.workload.provider} · {line.workload.modelId}
          </b>

          <p style={{ color: '#68756f', fontSize: 13 }}>
            Recommended: {line.recommended.name} ·{' '}
            {line.workload.requestsPerMonth.toLocaleString()} requests/month
          </p>

          <strong style={{ color: '#16734a' }}>
            {money(line.currentCost - line.optimizedCost)} estimated
            savings/month
          </strong>
        </article>
      ))}

      <p
        style={{
          fontSize: 12,
          color: '#68756f',
          lineHeight: 1.6,
          marginTop: 25,
        }}
      >
        Estimates depend on published pricing snapshots and assumptions. Model
        quality is workload-dependent; evaluate candidate models before
        production use. The Meterline commitment discount is illustrative.
      </p>

      <Link
        href="/"
        style={{
          display: 'inline-block',
          marginTop: 20,
          background: '#15231f',
          color: '#fff',
          padding: '14px 18px',
          borderRadius: 8,
          textDecoration: 'none',
        }}
      >
        Analyze your own workload →
      </Link>
    </main>
  );
}
