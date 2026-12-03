import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  GraduationCap,
  Headphones,
  Search,
  Trash2,
} from 'lucide-react';
import type { CourseDocument, NavId, SubjectName } from '../types';

interface CoursesModuleProps {
  courses: CourseDocument[];
  selectedCourseId?: string;
  onSelectCourse: (id: string) => void;
  onMarkStudied: (course: CourseDocument) => void;
  onDeleteCourse: (id: string) => void;
  onAskTutor: (courseId: string) => void;
  onListenCourse: (course: CourseDocument) => void;
  onNavigate: (view: NavId, refId?: string) => void;
}

export const CoursesModule: React.FC<CoursesModuleProps> = ({
  courses,
  selectedCourseId,
  onSelectCourse,
  onMarkStudied,
  onDeleteCourse,
  onAskTutor,
  onListenCourse,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('Toutes');

  const subjects = useMemo(() => {
    const uniq = Array.from(new Set(courses.map((c) => c.subject)));
    return ['Toutes', ...uniq];
  }, [courses]);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const matchSubj = subjectFilter === 'Toutes' || c.subject === (subjectFilter as SubjectName);
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.chapter.toLowerCase().includes(q) ||
        c.rawText.toLowerCase().includes(q);
      return matchSubj && matchQuery;
    });
  }, [courses, query, subjectFilter]);

  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) || filtered[0] || courses[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B172A]">Mes Cours</h1>
          <p className="text-sm text-slate-600">
            Supports structurés par matière, chapitre, tableaux, formules et corrigés conservés.
          </p>
        </div>
        <button
          onClick={() => onNavigate('importation')}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
        >
          Importer un nouveau support
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un cours, un chapitre ou un mot-clé..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F4F7FA] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {subjects.map((subj) => (
            <button
              key={subj}
              onClick={() => setSubjectFilter(subj)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                subjectFilter === subj
                  ? 'bg-[#0B172A] text-white'
                  : 'bg-[#F4F7FA] text-slate-700 hover:bg-slate-200'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* Split Library & Interactive Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 text-sm text-slate-500">
              Aucun cours ne correspond à ce filtre.
            </div>
          ) : (
            filtered.map((course) => {
              const isSelected = activeCourse?.id === course.id;
              return (
                <button
                  key={course.id}
                  onClick={() => onSelectCourse(course.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                    isSelected
                      ? 'bg-[#0B172A] text-white border-[#0B172A]'
                      : 'bg-white text-[#0B172A] border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`text-xs flex items-center gap-1.5 ${isSelected ? 'text-teal-300' : 'text-slate-500'}`}>
                    <span>{course.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className="uppercase">{course.courseType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{course.mastery}%</span>
                  </div>
                  <p className="mt-1 font-semibold text-sm leading-snug">{course.title}</p>
                  <p className={`mt-1 text-xs truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {course.chapter}
                  </p>
                </button>
              );
            })
          )}
        </aside>

        <main className="lg:col-span-8">
          {!activeCourse ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500">
              Sélectionne un cours pour démarrer l’étude interactive.
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{activeCourse.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCourse.chapter}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCourse.sourceLabel}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0B172A]">{activeCourse.title}</h2>
                </div>

                {activeCourse.sourceType !== 'starter_pack' && (
                  <button
                    onClick={() => onDeleteCourse(activeCourse.id)}
                    title="Supprimer ce cours importé"
                    className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Supprimer</span>
                  </button>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => onAskTutor(activeCourse.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B172A] text-white text-xs sm:text-sm font-medium hover:bg-[#142542] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <GraduationCap className="w-4 h-4 text-teal-400" />
                  <span>Expliquer avec Mon Professeur</span>
                </button>

                <button
                  onClick={() => onListenCourse(activeCourse)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs sm:text-sm font-medium hover:bg-teal-700 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Headphones className="w-4 h-4" />
                  <span>Lire la leçon (Audio)</span>
                </button>

                <button
                  onClick={() => onNavigate('resumes', activeCourse.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4F7FA] text-[#0B172A] text-xs sm:text-sm font-medium hover:bg-slate-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <FileText className="w-4 h-4 text-[#0D9488]" />
                  <span>Fiche & export PDF</span>
                </button>

                <button
                  onClick={() => onMarkStudied(activeCourse)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-[#0B172A] text-xs sm:text-sm font-medium hover:bg-slate-50 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
                  <span>Marquer étudié (+20% maîtrise)</span>
                </button>
              </div>

              {/* Structured Sections */}
              <div className="space-y-5">
                {activeCourse.sections.map((sec) => {
                  if (sec.type === 'chapter') {
                    return (
                      <div key={sec.id} className="pt-2 space-y-1.5">
                        <h3 className="text-lg font-bold text-[#0B172A]">{sec.title || sec.content}</h3>
                        {sec.title && sec.content !== sec.title && (
                          <p className="text-[15px] leading-relaxed text-slate-700">{sec.content}</p>
                        )}
                      </div>
                    );
                  }
                  if (sec.type === 'heading') {
                    return (
                      <h4 key={sec.id} className="text-base font-semibold text-[#0B172A] pt-2">
                        {sec.content}
                      </h4>
                    );
                  }
                  if (sec.type === 'formula') {
                    return (
                      <div key={sec.id} className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200">
                        <p className="text-xs font-semibold text-[#0D9488] mb-1">
                          {sec.title || 'Formule clé'}
                        </p>
                        <p className="font-mono text-sm sm:text-base font-semibold text-[#0B172A]">
                          {sec.content}
                        </p>
                      </div>
                    );
                  }
                  if (sec.type === 'table' && sec.rows && sec.rows.length > 0) {
                    return (
                      <div key={sec.id} className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="bg-[#0B172A] text-white">
                              {sec.rows[0].map((cell, idx) => (
                                <th key={idx} className="py-2.5 px-3.5 font-semibold">
                                  {cell}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {sec.rows.slice(1).map((row, rIdx) => (
                              <tr key={rIdx} className="bg-white">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="py-2.5 px-3.5 text-slate-700">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  }
                  if (sec.type === 'answer_key') {
                    return (
                      <div key={sec.id} className="p-4 rounded-xl bg-teal-50/70 border border-teal-200">
                        <p className="text-xs font-semibold text-[#0D9488] mb-1">
                          Corrigé conservé depuis le document
                        </p>
                        <p className="text-sm text-[#0B172A]">{sec.content}</p>
                      </div>
                    );
                  }
                  if (sec.type === 'exercise') {
                    return (
                      <div key={sec.id} className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
                        <p className="text-xs font-semibold text-amber-800 mb-1">
                          {sec.title || 'Exercice extrait du cours'}
                        </p>
                        <p className="text-sm text-[#0B172A]">{sec.content}</p>
                      </div>
                    );
                  }
                  return (
                    <p key={sec.id} className="text-[15px] leading-relaxed text-slate-700">
                      {sec.content}
                    </p>
                  );
                })}
              </div>

              {activeCourse.malagasyKeyNote && (
                <div className="p-4 rounded-xl bg-[#0B172A] text-white space-y-1">
                  <p className="text-xs font-semibold text-teal-300">
                    Fanazavana fanampiny amin’ny teny malagasy
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {activeCourse.malagasyKeyNote}
                  </p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
