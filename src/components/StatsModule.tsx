import React, { useMemo } from 'react';
import type { CourseDocument, ExerciseAttempt, MockExamResult, StudySession } from '../types';

interface StatsModuleProps {
  courses: CourseDocument[];
  attempts: ExerciseAttempt[];
  mockExams: MockExamResult[];
  sessions: StudySession[];
}

export const StatsModule: React.FC<StatsModuleProps> = ({
  courses,
  attempts,
  mockExams,
  sessions,
}) => {
  const successRate =
    attempts.length > 0
      ? Math.round((attempts.filter((a) => a.isCorrect).length / attempts.length) * 100)
      : 0;

  const subjectStats = useMemo(() => {
    const map = new Map<string, { masterySum: number; courseCount: number; attempts: number; correct: number }>();
    for (const c of courses) {
      const cur = map.get(c.subject) || { masterySum: 0, courseCount: 0, attempts: 0, correct: 0 };
      cur.masterySum += c.mastery;
      cur.courseCount += 1;
      map.set(c.subject, cur);
    }
    for (const a of attempts) {
      const cur = map.get(a.subject) || { masterySum: 0, courseCount: 0, attempts: 0, correct: 0 };
      cur.attempts += 1;
      if (a.isCorrect) cur.correct += 1;
      map.set(a.subject, cur);
    }
    return Array.from(map.entries()).map(([subject, data]) => ({
      subject,
      mastery: data.courseCount > 0 ? Math.round(data.masterySum / data.courseCount) : 0,
      attempts: data.attempts,
      accuracy: data.attempts > 0 ? Math.round((data.correct / data.attempts) * 100) : null,
    }));
  }, [courses, attempts]);

  const frequentErrors = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of attempts) {
      for (const err of a.detectedErrors) {
        counts.set(err, (counts.get(err) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [attempts]);

  const studiedCourses = courses.filter((c) => c.mastery >= 50 || Boolean(c.lastStudiedAt));
  const totalMinutes = Math.round(sessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B172A]">Statistiques & Suivi pédagogique</h1>
        <p className="text-sm text-slate-600">
          Mémoire locale de ta progression : cours étudiés, erreurs fréquentes, notions acquises et concours blancs.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Taux de réussite exercices</p>
          <p className="mt-2 text-3xl font-bold text-[#0D9488] tabular-nums">{successRate}%</p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{attempts.length} réponses enregistrées</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Cours étudiés</p>
          <p className="mt-2 text-3xl font-bold text-[#0B172A] tabular-nums">
            {studiedCourses.length} / {courses.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Conservés hors ligne</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Concours blancs passés</p>
          <p className="mt-2 text-3xl font-bold text-[#0B172A] tabular-nums">{mockExams.length}</p>
          <p className="mt-1 text-xs text-slate-500">
            {mockExams.length > 0
              ? `Dernier : ${mockExams[mockExams.length - 1].scorePercent}%`
              : 'Aucun encore'}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Séances enregistrées</p>
          <p className="mt-2 text-3xl font-bold text-[#0B172A] tabular-nums">{totalMinutes} min</p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{sessions.length} sessions</p>
        </div>
      </div>

      {/* Subject Mastery & Mock Exam Evolution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h2 className="text-lg font-bold text-[#0B172A]">Maîtrise par matière</h2>
          <div className="space-y-4">
            {subjectStats.map((st) => (
              <div key={st.subject} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#0B172A]">{st.subject}</span>
                  <span className="text-xs font-mono text-slate-600 tabular-nums">
                    Cours {st.mastery}%
                    {st.accuracy !== null ? ` · Exercices ${st.accuracy}% (${st.attempts})` : ''}
                  </span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0D9488] rounded-full"
                    style={{ width: `${Math.max(6, st.mastery)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h2 className="text-lg font-bold text-[#0B172A]">Erreurs fréquentes mémorisées</h2>
          {frequentErrors.length === 0 ? (
            <p className="text-sm text-slate-500">
              Aucune erreur récurrente détectée pour l’instant. Réalise des exercices pour alimenter l’analyse.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {frequentErrors.map(([err, count]) => (
                <li
                  key={err}
                  className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start justify-between gap-3 text-sm"
                >
                  <span className="text-amber-950">{err}</span>
                  <span className="font-mono text-xs font-bold text-amber-800 tabular-nums shrink-0">
                    {count}×
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Answers History */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <h2 className="text-lg font-bold text-[#0B172A]">Historique récent de tes réponses</h2>
        {attempts.length === 0 ? (
          <p className="text-sm text-slate-500">Tes réponses aux exercices apparaîtront ici.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Matière</th>
                  <th className="py-2.5 pr-4 font-semibold">Réponse saisie</th>
                  <th className="py-2.5 pr-4 font-semibold">Résultat</th>
                  <th className="py-2.5 font-semibold text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts
                  .slice(-10)
                  .reverse()
                  .map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 pr-4 font-medium text-[#0B172A]">{a.subject}</td>
                      <td className="py-2.5 pr-4 text-slate-600 max-w-xs truncate">{a.studentAnswer}</td>
                      <td className={`py-2.5 pr-4 font-semibold ${a.isCorrect ? 'text-[#0D9488]' : 'text-red-600'}`}>
                        {a.isCorrect ? 'Réussi' : 'À revoir'}
                      </td>
                      <td className="py-2.5 font-mono text-right tabular-nums">{a.score}%</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
