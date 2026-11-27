import {
  IonButton,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
} from '@ionic/react';
import { useMemo, useState } from 'react';
import {
  AcademicRecordEntry,
  Commission,
  CourseEnrollment,
  Subject,
} from '../types/academic';
import { checkCursadaEligibility, getSubjectState } from '../utils/correlatives';
import { StatusText } from './StatusText';

interface CursadaEnrollmentViewProps {
  subjects: Subject[];
  commissions: Commission[];
  records: AcademicRecordEntry[];
  courseEnrollments: CourseEnrollment[];
  studentCareer?: string;
  enrollmentError?: string | null;
  isAdminView?: boolean;
  onGoToOfferManagement?: () => void;
  busyActionId?: string | null;
  onEnroll: (subject: Subject, commission: Commission) => void;
  onDrop: (
    enrollment: CourseEnrollment,
    subject: Subject,
    commission: Commission,
  ) => void;
}

type FilterTab = 'todas' | 'habilitadas' | 'inscripto' | 'bloqueadas';

export function CursadaEnrollmentView({
  subjects,
  commissions,
  records,
  courseEnrollments,
  studentCareer,
  enrollmentError,
  isAdminView,
  onGoToOfferManagement,
  busyActionId,
  onEnroll,
  onDrop,
}: CursadaEnrollmentViewProps) {
  const [filterTab, setFilterTab] = useState<FilterTab>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>(
    commissions[0]?.subjectCode ?? '',
  );

  const offeredSubjects = useMemo(() => {
    const codesWithOffer = Array.from(
      new Set(commissions.map((c) => c.subjectCode)),
    );
    return codesWithOffer
      .map((code) => subjects.find((s) => s.code === code))
      .filter((s): s is Subject => Boolean(s))
      .sort((a, b) => a.year - b.year || a.code.localeCompare(b.code));
  }, [commissions, subjects]);

  const enrichedList = useMemo(() => {
    return offeredSubjects.map((subject) => {
      const state = getSubjectState(subject.code, records, courseEnrollments);
      const eligibility = checkCursadaEligibility(
        subject,
        subjects,
        records,
        courseEnrollments,
      );
      const activeEnrollment = courseEnrollments.find(
        (e) => e.subjectCode === subject.code && e.status === 'Activa',
      );
      const subjectCommissions = commissions.filter(
        (c) => c.subjectCode === subject.code,
      );
      return {
        subject,
        state,
        eligibility,
        activeEnrollment,
        subjectCommissions,
      };
    });
  }, [offeredSubjects, subjects, records, courseEnrollments, commissions]);

  const filteredList = useMemo(() => {
    return enrichedList.filter((item) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subject.code.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;

      if (filterTab === 'inscripto') return Boolean(item.activeEnrollment);
      if (filterTab === 'habilitadas') {
        return (
          item.eligibility.eligible &&
          item.state !== 'aprobada' &&
          item.state !== 'regular'
        );
      }
      if (filterTab === 'bloqueadas') return !item.eligibility.eligible;
      return true;
    });
  }, [enrichedList, filterTab, searchQuery]);

  const selectedItem =
    enrichedList.find((i) => i.subject.code === selectedSubjectCode) ??
    filteredList[0] ??
    enrichedList[0];

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Oferta Académica Vigente · Control Automático de Correlatividades
              {studentCareer ? ` · ${studentCareer}` : ''}
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Inscripción a Cursadas y Selección de Comisiones
            </h1>
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            Inscripciones activas:{' '}
            <strong className="text-slate-900">
              {courseEnrollments.filter((e) => e.status === 'Activa').length}
            </strong>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-4">
          <div className="overflow-x-auto">
            <IonSegment
              value={filterTab}
              onIonChange={(e) =>
                setFilterTab((e.detail.value as FilterTab) ?? 'todas')
              }
              className="bg-slate-100 rounded-lg p-0.5 w-auto"
            >
              <IonSegmentButton value="todas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">Todas</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="habilitadas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Habilitadas
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="inscripto" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Mis inscripciones
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="bloqueadas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Bloqueadas
                </IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          <div className="w-full lg:w-72 border border-slate-300 rounded-lg overflow-hidden">
            <IonSearchbar
              value={searchQuery}
              onIonInput={(e) => setSearchQuery(String(e.detail.value ?? ''))}
              placeholder="Buscar código o materia..."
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Asignaturas en Oferta ({filteredList.length})
            </h2>
          </div>

          {filteredList.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600 space-y-3">
              {offeredSubjects.length === 0 ? (
                <>
                  <p>
                    No hay comisiones de cursada publicadas todavía
                    {studentCareer ? ` para ${studentCareer}` : ''}.
                  </p>
                  {isAdminView && onGoToOfferManagement && (
                    <IonButton
                      type="button"
                      size="small"
                      onClick={onGoToOfferManagement}
                      className="normal-case text-xs font-semibold"
                    >
                      Publicar Comisiones en Gestión
                    </IonButton>
                  )}
                </>
              ) : (
                <p>No hay asignaturas disponibles para el filtro seleccionado.</p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredList.map(
                ({ subject, state, eligibility, activeEnrollment }) => {
                  const isSelected = selectedItem?.subject.code === subject.code;
                  return (
                    <button
                      key={subject.code}
                      type="button"
                      onClick={() => setSelectedSubjectCode(subject.code)}
                      className={`w-full text-left px-5 py-4 transition-colors cursor-pointer min-h-[60px] ${
                        isSelected
                          ? 'bg-sky-50/80'
                          : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-sky-800">
                          {subject.code} · {subject.year}° Año
                        </span>
                        {activeEnrollment ? (
                          <StatusText variant="cursando" label="Inscripto" />
                        ) : state === 'aprobada' ? (
                          <StatusText variant="aprobada" label="Aprobada" />
                        ) : state === 'regular' ? (
                          <StatusText variant="regular" label="Regularizada" />
                        ) : eligibility.eligible ? (
                          <StatusText variant="habilitada" label="Habilitada" />
                        ) : (
                          <StatusText variant="bloqueada" label="Bloqueada" />
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1">
                        {subject.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {subject.term} · {subject.weeklyHours} hs/sem ·{' '}
                        {subject.credits} créditos
                      </p>
                    </button>
                  );
                },
              )}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {selectedItem ? (
            <>
              <div className="px-6 py-5 border-b border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-sky-800">
                    {selectedItem.subject.code} · {selectedItem.subject.year}° Año ·{' '}
                    {selectedItem.subject.term}
                  </span>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {selectedItem.subject.credits} créditos ·{' '}
                    {selectedItem.subject.weeklyHours} hs semanales
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900 mt-1">
                  {selectedItem.subject.name}
                </h2>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  {selectedItem.state === 'aprobada' ? (
                    <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                      Ya aprobaste esta asignatura en tu Historia Académica. No
                      requiere nueva inscripción a cursada.
                    </div>
                  ) : selectedItem.state === 'regular' ? (
                    <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                      Poseés cursada regularizada vigente. Podés inscribirte a
                      Examen Final o recursar si deseás optar por promoción.
                    </div>
                  ) : selectedItem.eligibility.eligible ? (
                    <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                      Control de correlativas aprobado: cumplís con todos los
                      requisitos previos para cursar.
                    </div>
                  ) : (
                    <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg p-3.5 space-y-1.5">
                      <p className="font-semibold">
                        Inscripción bloqueada por régimen de correlatividades:
                      </p>
                      <ul className="list-disc pl-4 space-y-1">
                        {selectedItem.eligibility.missing.map((m) => (
                          <li key={m.code}>
                            <span className="font-mono">{m.code}</span> {m.name}:
                            requiere estado <strong>{m.requiredState}</strong>{' '}
                            (estado actual: {m.currentState}).
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Comisiones Disponibles ({selectedItem.subjectCommissions.length})
                </h3>
              </div>

              <div className="divide-y divide-slate-200">
                {selectedItem.subjectCommissions.map((com) => {
                  const isEnrolledHere =
                    selectedItem.activeEnrollment?.commissionId === com.id;
                  const isEnrolledOther =
                    Boolean(selectedItem.activeEnrollment) && !isEnrolledHere;
                  const seatsLeft = com.maxCapacity - com.enrolledCount;
                  const isFull = seatsLeft <= 0 && !isEnrolledHere;
                  const canEnroll =
                    selectedItem.eligibility.eligible &&
                    selectedItem.state !== 'aprobada' &&
                    !selectedItem.activeEnrollment &&
                    !isFull;
                  const isBusy = busyActionId === com.id;

                  return (
                    <div
                      key={com.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-900">
                            Comisión {com.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Turno {com.shift}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Cupo: {com.enrolledCount}/{com.maxCapacity} (
                            {seatsLeft > 0 ? `${seatsLeft} libres` : 'Completo'})
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-900">
                          {com.schedule}
                        </p>
                        <p className="text-xs text-slate-600">
                          Docente: {com.professor} · {com.buildingRoom}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {isEnrolledHere && selectedItem.activeEnrollment ? (
                          <IonButton
                            type="button"
                            size="small"
                            fill="outline"
                            color="danger"
                            disabled={isBusy}
                            onClick={() =>
                              onDrop(
                                selectedItem.activeEnrollment!,
                                selectedItem.subject,
                                com,
                              )
                            }
                            className="normal-case text-xs font-semibold"
                          >
                            {isBusy ? 'Procesando...' : 'Darse de baja'}
                          </IonButton>
                        ) : (
                          <IonButton
                            type="button"
                            size="small"
                            disabled={!canEnroll || isBusy}
                            onClick={() => onEnroll(selectedItem.subject, com)}
                            className="normal-case text-xs font-semibold"
                          >
                            {isBusy
                              ? 'Inscribiendo...'
                              : isFull
                              ? 'Sin cupo'
                              : isEnrolledOther
                              ? 'Ya inscripto en otra'
                              : !selectedItem.eligibility.eligible
                              ? 'Bloqueada'
                              : 'Inscribirse'}
                          </IonButton>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="p-10 text-center text-sm text-slate-500">
              Seleccioná una asignatura para ver sus comisiones disponibles.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
