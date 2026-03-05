import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { QuestionsQuerySchema } from '@/lib/schemas';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const parsed = QuestionsQuerySchema.safeParse({
    topic: url.searchParams.get('topic') ?? undefined,
    limit: url.searchParams.get('limit') ?? undefined,
    shuffle: url.searchParams.get('shuffle') ?? undefined,
    mode: url.searchParams.get('mode') ?? undefined
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid query', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { topic, limit, shuffle: doShuffle, mode } = parsed.data;

  let where: any = topic ? { topic } : undefined;

  if (mode === 'reviewWrong') {
    // find the most-missed questions from recent attempts
    const attempts = await prisma.attempt.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
    const wrongCounts = new Map<string, number>();
    for (const a of attempts) {
      const arr = JSON.parse(a.answersJson || '[]') as Array<{ questionId: string; isCorrect: boolean }>;
      for (const item of arr) {
        if (!item?.questionId) continue;
        if (!item.isCorrect) wrongCounts.set(item.questionId, (wrongCounts.get(item.questionId) ?? 0) + 1);
      }
    }
    const wrongIds = Array.from(wrongCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);

    where = {
      ...(topic ? { topic } : {}),
      id: { in: wrongIds.length ? wrongIds : ['__none__'] }
    };
  }

  const rows = await prisma.question.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });

  const mapped = rows.map((q) => ({
    id: q.id,
    topic: q.topic,
    prompt: q.prompt,
    options: JSON.parse(q.optionsJson) as string[],
    // Do NOT send correct answer in this endpoint for the quiz.
    difficulty: q.difficulty,
    tags: JSON.parse(q.tagsJson) as string[]
  }));

  const out = doShuffle ? shuffle(mapped) : mapped;
  const sliced = typeof limit === 'number' ? out.slice(0, limit) : out;

  return NextResponse.json({ questions: sliced });
}
