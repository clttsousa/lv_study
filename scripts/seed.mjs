import { PrismaClient } from '@prisma/client';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

function readJson(relPath) {
  const p = path.join(process.cwd(), relPath);
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw);
}

async function main() {
  const questions = readJson('data/questions.json');
  console.log(`Seeding ${questions.length} questions...`);

  // Idempotent seed: upsert by stable slug (hash of content)
  // We do NOT delete attempts by default so you don't lose progress.

  for (const q of questions) {
    const slug = crypto
      .createHash('sha1')
      .update(JSON.stringify({ topic: q.topic, prompt: q.prompt, options: q.options }))
      .digest('hex');

    await prisma.question.upsert({
      where: { slug },
      create: {
        slug,
        topic: q.topic,
        prompt: q.prompt,
        optionsJson: JSON.stringify(q.options),
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        difficulty: q.difficulty ?? 'medium',
        tagsJson: JSON.stringify(q.tags ?? [])
      },
      update: {
        topic: q.topic,
        prompt: q.prompt,
        optionsJson: JSON.stringify(q.options),
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        difficulty: q.difficulty ?? 'medium',
        tagsJson: JSON.stringify(q.tags ?? [])
      }
    });
  }

  console.log('Seed done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
