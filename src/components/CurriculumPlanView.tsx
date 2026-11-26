import { IonIcon, IonLabel, IonSegment, IonSegmentButton } from '@ionic/react';
import { arrowForwardOutline } from 'ionicons/icons';
import { useEffect, useMemo, useState } from 'react';
import {
  AcademicRecordEntry,
  CourseEnrollment,
  Subject,
} from '../types/academic';
import {
  checkCursadaEligibility,
  getSubjectLatestGrade,
  getSubjectState,
  stateLabel,
} from '../utils/correlatives';
import { StatusText } from './StatusText';

interface CurriculumPlanViewProps {
  subjects: Subject[];
  records: AcademicRecordEntry[];
  courseEnrollments: CourseEnrollment[];
}

export function CurriculumPlanView({
  subjects,
  records,
  courseEnrollments,
}: CurriculumPlanViewProps) {
  const [selectedCode, setSelectedCode] = useState<string>(
    subjects[0]?.code ?? '',
  );
  const [yearFilter, setYearFilter] = useState<string>('todos');

  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((s) => s.code === selectedCode)) {
      setSelectedCode(subjects[0].code);
    }
  }, [subjects, selectedCode]);

  const years = useMemo(
    () => Array.from(new Set(subjects.map((s) => s.year))).sort((a, b) => a - b),
    [subjects],
  );

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.code, s])),
    [subjects],
  );

  const selectedSubject = subjectMap.get(selectedCode) ?? subjects[0];

  const unlocksSubjects = useMemo(() => {
    if (!selectedSubject) return [];
    return subjects.filter(
      (s) =>
        s.reqRegularToEnroll.includes(selectedSubject.code) ||
        s.reqApprovedToEnroll.includes(selectedSubject.code) ||
        s.reqApprovedToPassFinal.includes(selectedSubject.code),
    );
  }, [subjects, selectedSubject]);

  const relatedCodes = useMemo(() => {
    const set = new Set<string>();
    if (!selectedSubject) return set;
    selectedSubject.reqRegularToEnroll.forEach((c) => set.add(c));
    selectedSubject.reqApprovedToEnroll.forEach((c) => set.add(c));
    selectedSubject.reqApprovedToPassFinal.forEach((c) => set.add(c));
    unlocksSubjects.forEach((s) => set.add(s.code));
    return set;
  }, [selectedSubject, unlocksSubjects]);

  if (!selectedSubject) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
        No hay materias cargadas en la tabla <code className="font-mono">materias</code>.
      </div>
    );
  }

  const selectedState = getSubjectState(
    selectedSubject.code,
    records,
    courseEnrollments,
  );
  const selectedEligibility = checkCursadaEligibility(
    selectedSubject,
    subjects,
    records,
    courseEnrollments,
  );

  const displayedYears =
    yearFilter === 'todos'
      ? years
      : years.filter((y) => String(y) === yearFilter);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Plan de Estudios Vigente · Mapa de Correlativas
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Plan de Estudios y Mapa de Correlatividades
            </h1>
          </div>

          <div className="overflow-x-auto">
            <IonSegment
              value={yearFilter}
              onIonChange={(e) =>
                setYearFilter(String(e.detail.value ?? 'todos'))
              }
              className="bg-slate-100 rounded-lg p-0.5 w-auto"
            >
              <IonSegmentButton value="todos" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">Todos</IonLabel>
              </IonSegmentButton>
              {years.map((yr) => (
                <IonSegmentButton
                  key={yr}
                  value={String(yr)}
                  className="min-h-[36px]"
                >
                  <IonLabel className="text-xs normal-case px-2">
                    {yr}° Año
                  </IonLabel>
                </IonSegmentButton>
              ))}
            </IonSegment>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {displayedYears.map((yr) => {
            const yearSubjects = subjects.filter((s) => s.year === yr);
            return (
              <section
                key={yr}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    {yr}° Año del Plan de Estudios
                  </h2>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {yearSubjects.length} asignaturas
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
                  {yearSubjects.map((sub) => {
                    const state = getSubjectState(
                      sub.code,
                      records,
                      courseEnrollments,
                    );
                    const grade = getSubjectLatestGrade(sub.code, records);
                    const isSelected = selectedSubject.code === sub.code;
                    const isRelated = relatedCodes.has(sub.code);

                    return (
                      <button
                        key={sub.code}
                        type="button"
                        onClick={() => setSelectedCode(sub.code)}
                        className={`text-left p-4 transition-colors cursor-pointer min-h-[76px] ${
                          isSelected
                            ? 'bg-sky-50 ring-1 ring-inset ring-sky-600'
                            : isRelated
                            ? 'bg-amber-50/40 hover:bg-amber-50/70'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-semibold text-sky-800">
                            {sub.code}
                          </span>
                          <StatusText
                            variant={state}
                            label={
                              grade !== null
                                ? `${stateLabel(state)} (${grade})`
                                : stateLabel(state)
                            }
                          />
                        </div>
                        <p className="text-sm font-semibold text-slate-900 mt-1.5">
                          {sub.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                          {sub.term} · {sub.weeklyHours} hs · {sub.credits} cr.
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl sticky top-4 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-sky-800">
                {selectedSubject.code} · {selectedSubject.year}° Año
              </span>
              <StatusText
                variant={selectedState}
                label={stateLabel(selectedState)}
              />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 mt-1">
              {selectedSubject.name}
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
              {selectedSubject.term} · {selectedSubject.weeklyHours} hs/semana ·{' '}
              {selectedSubject.credits} créditos académicos
            </p>
          </div>

          <div className="divide-y divide-slate-200 text-sm">
            <div className="p-6 space-y-3">
              <h3 className="font-display text-xs font-semibold text-slate-900 uppercase tracking-wide">
                Correlativas para Cursar
              </h3>

              {selectedSubject.reqRegularToEnroll.length === 0 &&
              selectedSubject.reqApprovedToEnroll.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Sin requisitos previos para cursar.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedSubject.reqRegularToEnroll.map((reqCode) => {
                    const reqSub = subjectMap.get(reqCode);
                    const reqState = getSubjectState(
                      reqCode,
                      records,
                      courseEnrollments,
                    );
                    const met =
                      reqState === 'regular' || reqState === 'aprobada';
                    return (
                      <button
                        key={`reg-${reqCode}`}
                        type="button"
                        onClick={() => setSelectedCode(reqCode)}
                        className="w-full text-left flex items-center justify-between gap-2 py-2 px-2.5 rounded-lg hover:bg-slate-50 border border-slate-200 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-900 truncate">
                            <span className="font-mono text-sky-800 mr-1.5">
                              {reqCode}
                            </span>
                            {reqSub?.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Requiere: Regularizada
                          </p>
                        </div>
                        <StatusText
                          variant={met ? 'aprobada' : 'bloqueada'}
                          label={met ? 'Cumplida' : stateLabel(reqState)}
                        />
                      </button>
                    );
                  })}

                  {selectedSubject.reqApprovedToEnroll.map((reqCode) => {
                    const reqSub = subjectMap.get(reqCode);
                    const reqState = getSubjectState(
                      reqCode,
                      records,
                      courseEnrollments,
                    );
                    const met = reqState === 'aprobada';
                    return (
                      <button
                        key={`app-${reqCode}`}
                        type="button"
                        onClick={() => setSelectedCode(reqCode)}
                        className="w-full text-left flex items-center justify-between gap-2 py-2 px-2.5 rounded-lg hover:bg-slate-50 border border-slate-200 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-900 truncate">
                            <span className="font-mono text-sky-800 mr-1.5">
                              {reqCode}
                            </span>
                            {reqSub?.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Requiere: Final Aprobado
                          </p>
                        </div>
                        <StatusText
                          variant={met ? 'aprobada' : 'bloqueada'}
                          label={met ? 'Cumplida' : stateLabel(reqState)}
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="text-xs text-slate-600 pt-1">
                Situación actual:{' '}
                <strong
                  className={
                    selectedEligibility.eligible
                      ? 'text-emerald-700'
                      : 'text-red-700'
                  }
                >
                  {selectedEligibility.eligible
                    ? 'Habilitada para cursar'
                    : 'No habilitada aún'}
                </strong>
              </p>
            </div>

            <div className="p-6 space-y-2.5">
              <h3 className="font-display text-xs font-semibold text-slate-900 uppercase tracking-wide">
                Correlativas para Rendir Final
              </h3>
              {selectedSubject.reqApprovedToPassFinal.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Sin finales previos requeridos.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {selectedSubject.reqApprovedToPassFinal.map((reqCode) => {
                    const reqSub = subjectMap.get(reqCode);
                    const reqState = getSubjectState(
                      reqCode,
                      records,
                      courseEnrollments,
                    );
                    const met = reqState === 'aprobada';
                    return (
                      <button
                        key={`fin-${reqCode}`}
                        type="button"
                        onClick={() => setSelectedCode(reqCode)}
                        className="w-full text-left flex items-center justify-between gap-2 py-2 px-2.5 rounded-lg hover:bg-slate-50 border border-slate-200 cursor-pointer"
                      >
                        <span className="text-xs font-medium text-slate-800 truncate">
                          <span className="font-mono text-sky-800 mr-1.5">
                            {reqCode}
                          </span>
                          {reqSub?.name}
                        </span>
                        <StatusText
                          variant={met ? 'aprobada' : 'bloqueada'}
                          label={met ? 'Aprobada' : stateLabel(reqState)}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-6 space-y-2.5">
              <h3 className="font-display text-xs font-semibold text-slate-900 uppercase tracking-wide">
                Habilita a Cursar / Rendir ({unlocksSubjects.length})
              </h3>
              {unlocksSubjects.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Asignatura de tramo superior sin dependientes registradas.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {unlocksSubjects.map((dep) => (
                    <button
                      key={dep.code}
                      type="button"
                      onClick={() => setSelectedCode(dep.code)}
                      className="w-full text-left flex items-center justify-between gap-2 py-2 px-2.5 rounded-lg hover:bg-slate-50 border border-slate-200 cursor-pointer"
                    >
                      <span className="text-xs font-medium text-slate-800 truncate">
                        <span className="font-mono text-sky-800 mr-1.5">
                          {dep.code}
                        </span>
                        {dep.name}
                      </span>
                      <IonIcon
                        icon={arrowForwardOutline}
                        className="text-slate-400 text-sm shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
