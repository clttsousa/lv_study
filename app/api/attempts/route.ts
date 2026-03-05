import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { SubmitAttemptSchema } from '@/lib/schemas';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = SubmitAttemptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { answers, mode, topic, durationMs } = parsed.data;
  const ids = answers.map((a) => a.questionId);
  const questions = await prisma.question.findMany({ where: { id: { in: ids } } });

  const byId = new Map(questions.map((q) => [q.id, q] as const));

  let score = 0;
  const detailed = answers.map((a) => {
    const q = byId.get(a.questionId);
    if (!q) {
      return {
        questionId: a.questionId,
        ok: false,
        error: 'Question not found'
      };
    }

    const ok = a.chosenIndex >= 0 && a.chosenIndex === q.correctIndex;
    if (ok) score += 1;

    return {
      questionId: q.id,
      topic: q.topic,
      prompt: q.prompt,
      options: JSON.parse(q.optionsJson) as string[],
      chosenIndex: a.chosenIndex,
      correctIndex: q.correctIndex,
      ok,
      explanation: q.explanation,
      difficulty: q.difficulty,
      tags: JSON.parse(q.tagsJson) as string[]
    };
  });

  const total = detailed.filter((d) => 'ok' in d).length;

  const attempt = await prisma.attempt.create({
    data: {
      mode,
      topic,
      durationMs: durationMs ?? 0,
      score,
      total,
      answersJson: JSON.stringify(
        detailed
          .filter((d) => 'questionId' in d && 'ok' in d)
          .map((d) => ({
            questionId: (d as any).questionId,
            chosenIndex: (d as any).chosenIndex,
            correctIndex: (d as any).correctIndex,
            isCorrect: (d as any).ok
          }))
      )
    }
  });

  return NextResponse.json({
    attemptId: attempt.id,
    score,
    total,
    detailed
  });
}

export async function GET() {
  const rows = await prisma.attempt.findMany({ orderBy: { createdAt: 'desc' }, take: 30 });
  return NextResponse.json({
    attempts: rows.map((a) => ({
      id: a.id,
      mode: a.mode,
      topic: a.topic,
      score: a.score,
      total: a.total,
      durationMs: a.durationMs,
      createdAt: a.createdAt
    }))
  });
}
