import {
  IonButton,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import { useMemo, useState } from 'react';
import {
  AcademicRecordEntry,
  CourseEnrollment,
  ExamEnrollment,
  ExamTable,
  Subject,
} from '../types/academic';
import {
  checkExamEligibility,
  formatDateAr,
  getSubjectState,
} from '../utils/correlatives';
import { StatusText } from './StatusText';

interface FinalExamsViewProps {
  subjects: Subject[];
  examTables: ExamTable[];
  records: AcademicRecordEntry[];
  courseEnrollments: CourseEnrollment[];
  examEnrollments: ExamEnrollment[];
  studentCareer?: string;
  enrollmentError?: string | null;
  isAdminView?: boolean;
  onGoToOfferManagement?: () => void;
  busyActionId?: string | null;
  onEnrollExam: (
    subject: Subject,
    examTable: ExamTable,
    condition: 'Regular' | 'Libre',
  ) => void;
  onDropExam: (
    enrollment: ExamEnrollment,
    subject: Subject,
    examTable: ExamTable,
  ) => void;
}

type ExamFilter = 'todas' | 'habilitadas' | 'inscriptas';

export function FinalExamsView({
  subjects,
  examTables,
  records,
  courseEnrollments,
  examEnrollments,
  studentCareer,
  enrollmentError,
  isAdminView,
  onGoToOfferManagement,
  busyActionId,
  onEnrollExam,
  onDropExam,
}: FinalExamsViewProps) {
  const [filter, setFilter] = useState<ExamFilter>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConditionByTable, setSelectedConditionByTable] = useState<
    Record<string, 'Regular' | 'Libre'>
  >({});

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.code, s])),
    [subjects],
  );

  const enrichedTables = useMemo(() => {
    return examTables
      .map((table) => {
        const subject = subjectMap.get(table.subjectCode);
        if (!subject) return null;
        const subjectState = getSubjectState(
          subject.code,
          records,
          courseEnrollments,
        );

        const defaultCondition: 'Regular' | 'Libre' =
          subjectState === 'regular' && table.allowedConditions.includes('Regular')
            ? 'Regular'
            : table.allowedConditions.includes('Libre')
            ? 'Libre'
            : 'Regular';

        const chosenCondition =
          selectedConditionByTable[table.id] ?? defaultCondition;

        const eligibility = checkExamEligibility(
          subject,
          subjects,
          records,
          courseEnrollments,
          chosenCondition,
        );

        const activeEnrollment = examEnrollments.find(
          (e) => e.examTableId === table.id && e.status === 'Inscripto',
        );
        const otherSubjectEnrollment = examEnrollments.find(
          (e) =>
            e.subjectCode === subject.code &&
            e.examTableId !== table.id &&
            e.status === 'Inscripto',
        );

        return {
          table,
          subject,
          subjectState,
          chosenCondition,
          eligibility,
          activeEnrollment,
          otherSubjectEnrollment,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [
    examTables,
    subjectMap,
    records,
    courseEnrollments,
    subjects,
    selectedConditionByTable,
    examEnrollments,
  ]);

  const filteredTables = useMemo(() => {
    return enrichedTables.filter((row) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        row.subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        row.subject.code.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (filter === 'inscriptas') return Boolean(row.activeEnrollment);
      if (filter === 'habilitadas') return row.eligibility.eligible;
      return true;
    });
  }, [enrichedTables, filter, searchQuery]);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Mesas de Examen Final · Turnos Vigentes
              {studentCareer ? ` · ${studentCareer}` : ''}
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Inscripción a Mesas de Exámenes Finales
            </h1>
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            Mesas confirmadas:{' '}
            <strong className="text-slate-900">
              {examEnrollments.filter((e) => e.status === 'Inscripto').length}
            </strong>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-4">
          <div className="overflow-x-auto">
            <IonSegment
              value={filter}
              onIonChange={(e) =>
                setFilter((e.detail.value as ExamFilter) ?? 'todas')
              }
              className="bg-slate-100 rounded-lg p-0.5 w-auto"
            >
              <IonSegmentButton value="todas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Todas las mesas
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="habilitadas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Habilitadas
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="inscriptas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Mis inscripciones
                </IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          <div className="w-full lg:w-72 border border-slate-300 rounded-lg overflow-hidden">
            <IonSearchbar
              value={searchQuery}
              onIonInput={(e) => setSearchQuery(String(e.detail.value ?? ''))}
              placeholder="Buscar asignatura o código..."
              debounce={150}
              className="nexo-searchbar text-sm"
            />
          </div>
        </div>

        {enrollmentError && (
          <div
            role="alert"
            className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900"
          >
            {enrollmentError}
          </div>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {filteredTables.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600 space-y-3">
            {enrichedTables.length === 0 ? (
              <>
                <p>
                  No hay mesas de examen final publicadas todavía
                  {studentCareer ? ` para ${studentCareer}` : ''}.
                </p>
                {isAdminView && onGoToOfferManagement && (
                  <IonButton
                    type="button"
                    size="small"
                    onClick={onGoToOfferManagement}
                    className="normal-case text-xs font-semibold"
                  >
                    Publicar Mesas de Examen en Gestión
                  </IonButton>
                )}
              </>
            ) : (
              <p>No se encontraron mesas de examen para el criterio seleccionado.</p>
            )}
          </div>
        ) : (
          filteredTables.map(
            ({
              table,
              subject,
              subjectState,
              chosenCondition,
              eligibility,
              activeEnrollment,
              otherSubjectEnrollment,
            }) => {
              const seatsLeft = table.maxCapacity - table.enrolledCount;
              const isBusy = busyActionId === table.id;
              return (
                <div
                  key={table.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-sky-800">
                        {subject.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{table.callLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {formatDateAr(table.date)} — {table.time}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Cupo {table.enrolledCount}/{table.maxCapacity}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-bold text-slate-900">
                      {subject.name}
                    </h2>

                    <p className="text-xs text-slate-600">
                      {table.room} · Tribunal evaluador: {table.tribunal}
                    </p>

                    <div className="pt-1">
                      {activeEnrollment ? (
                        <StatusText
                          variant="cursando"
                          label={`Inscripto (${activeEnrollment.condition}) · Comprobante ${activeEnrollment.receiptCode}`}
                        />
                      ) : eligibility.eligible ? (
                        <StatusText
                          variant="habilitada"
                          label={
                            subjectState === 'regular'
                              ? 'Habilitado por cursada regularizada vigente'
                              : 'Habilitado para rendir en condición Libre'
                          }
                        />
                      ) : (
                        <div className="space-y-1">
                          <StatusText
                            variant="bloqueada"
                            label={
                              eligibility.reason ??
                              'No cumple requisitos para rendir'
                            }
                          />
                          {eligibility.missing.length > 0 && (
                            <p className="text-xs text-red-700">
                              Falta aprobar:{' '}
                              {eligibility.missing
                                .map((m) => `${m.code} (${m.name})`)
                                .join(', ')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
                    {!activeEnrollment && (
                      <div className="flex items-center gap-2 border border-slate-300 rounded-lg px-2.5 bg-white">
                        <span className="text-xs text-slate-500 whitespace-nowrap">
                          Condición:
                        </span>
                        <IonSelect
                          interface="popover"
                          value={chosenCondition}
                          aria-label="Condición para rendir"
                          onIonChange={(e) =>
                            setSelectedConditionByTable((prev) => ({
                              ...prev,
                              [table.id]: e.detail.value as 'Regular' | 'Libre',
                            }))
                          }
                          className="text-xs font-medium min-h-[36px]"
                        >
                          {table.allowedConditions.map((cond) => (
                            <IonSelectOption key={cond} value={cond}>
                              {cond}
                            </IonSelectOption>
                          ))}
                        </IonSelect>
                      </div>
                    )}

                    {activeEnrollment ? (
                      <IonButton
                        type="button"
                        size="small"
                        fill="outline"
                        color="danger"
                        disabled={isBusy}
                        onClick={() =>
                          onDropExam(activeEnrollment, subject, table)
                        }
                        className="normal-case text-xs font-semibold"
                      >
                        {isBusy ? 'Anulando...' : 'Anular inscripción'}
                      </IonButton>
                    ) : (
                      <IonButton
                        type="button"
                        size="small"
                        disabled={
                          !eligibility.eligible ||
                          seatsLeft <= 0 ||
                          Boolean(otherSubjectEnrollment) ||
                          isBusy
                        }
                        onClick={() =>
                          onEnrollExam(subject, table, chosenCondition)
                        }
                        className="normal-case text-xs font-semibold"
                      >
                        {isBusy
                          ? 'Inscribiendo...'
                          : otherSubjectEnrollment
                          ? 'Ya inscripto en otra mesa'
                          : seatsLeft <= 0
                          ? 'Mesa completa'
                          : 'Inscribirse a Mesa'}
                      </IonButton>
                    )}
                  </div>
                </div>
              );
            },
          )
        )}
      </section>
    </div>
  );
}
