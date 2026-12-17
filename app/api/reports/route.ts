
import { NextRequest, NextResponse } from 'next/server';
import { calculateReport } from '@/lib/cost-engine';
import { IntakeSchema } from '@/lib/types';
import { getAdminDb } from '@/lib/supabase';
import { MODELS } from '@/lib/models';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';

  if (!rateLimit(`report:${ip}`, 12, 60_000)) {
    return NextResponse.json(
      { error: 'Too many reports. Try again later.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = IntakeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid workload data', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (
      !parsed.data.workloads.every(w =>
        MODELS.some(
          m =>
            m.id === w.modelId &&
            m.provider.toLowerCase() === w.provider.toLowerCase()
        )
      )
    ) {
      return NextResponse.json(
        { error: 'Unknown provider/model selection.' },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const report = calculateReport(parsed.data.workloads, id);
    const db = getAdminDb();

    if (db) {
      const { error } = await db
        .from('reports')
        .insert({ id, report, public_data: report });

      if (error) throw error;
    }

    return NextResponse.json({
      report,
      persisted: !!db,
      message: db
        ? undefined
        : 'Demo mode: configure Supabase to persist shareable reports.',
    });
  } catch (error) {
    console.error('REPORT API ERROR:', error);

    return NextResponse.json(
      { error: 'Could not create report.' },
      { status: 500 }
    );
  }
}
