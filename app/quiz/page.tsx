import { Suspense } from 'react';
import QuizClient from './quiz-client';

export default function QuizPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted">Carregando quiz...</div>}>
      <QuizClient />
    </Suspense>
  );
}
