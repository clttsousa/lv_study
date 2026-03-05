import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const attempts = await prisma.attempt.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200
  });

  const byTopic = new Map<string, { correct: number; total: number }>();
  const wrongCounts = new Map<string, number>();

  for (const a of attempts) {
    const arr = JSON.parse(a.answersJson || '[]') as Array<{
      questionId: string;
      isCorrect: boolean;
    }>;
    for (const item of arr) {
      if (!item?.questionId) continue;
      if (!item.isCorrect) wrongCounts.set(item.questionId, (wrongCounts.get(item.questionId) ?? 0) + 1);
    }

    const t = a.topic ?? 'Geral';
    const cur = byTopic.get(t) ?? { correct: 0, total: 0 };
    cur.correct += a.score;
    cur.total += a.total;
    byTopic.set(t, cur);
  }

  const topicStats = Array.from(byTopic.entries())
    .map(([topic, v]) => ({
      topic,
      correct: v.correct,
      total: v.total,
      accuracy: v.total > 0 ? v.correct / v.total : 0
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  const wrongTop = Array.from(wrongCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([questionId, wrongCount]) => ({ questionId, wrongCount }));

  return NextResponse.json({ topicStats, wrongTop });
}
