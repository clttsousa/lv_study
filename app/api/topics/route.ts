import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const rows = await prisma.question.findMany({
    select: { topic: true }
  });
  const topics = Array.from(new Set(rows.map((r) => r.topic))).sort((a, b) => a.localeCompare(b));
  return NextResponse.json({ topics });
}
