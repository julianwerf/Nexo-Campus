import {
  IonButton,
  IonIcon,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
} from '@ionic/react';
import { addOutline } from 'ionicons/icons';
import { useEffect, useMemo, useState } from 'react';
import {
  CampusStudentSummary,
  Commission,
  ExamTable,
  Subject,
} from '../types/academic';
import { formatDateAr } from '../utils/correlatives';
import { StatusText } from './StatusText';

interface ManagementOfferViewProps {
  subjects: Subject[];
  commissions: Commission[];
  examTables: ExamTable[];
  onCreateCommission: (
    commission: Omit<Commission, 'id' | 'enrolledCount'>,
  ) => Promise<void>;
  onCreateExamTable: (
    table: Omit<ExamTable, 'id' | 'enrolledCount'>,
  ) => Promise<void>;
}

export function ManagementOfferView({
  subjects,
  commissions,
  examTables,
  onCreateCommission,
  onCreateExamTable,
}: ManagementOfferViewProps) {
  const [activeTab, setActiveTab] = useState<'comisiones' | 'mesas'>(
    'comisiones',
  );
  const [selectedCareer, setSelectedCareer] = useState<string>('TODAS');

  const careers = useMemo(() => {
    const set = new Set<string>();
    subjects.forEach((s) => {
      if (s.career) set.add(s.career);
    });
    commissions.forEach((c) => {
      if (c.career) set.add(c.career);
    });
    examTables.forEach((t) => {
      if (t.career) set.add(t.career);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [subjects, commissions, examTables]);

  const filteredSubjects = useMemo(() => {
    if (selectedCareer === 'TODAS') return subjects;
    return subjects.filter((s) => s.career === selectedCareer);
  }, [subjects, selectedCareer]);

  const filteredCommissions = useMemo(() => {
    if (selectedCareer === 'TODAS') return commissions;
    return commissions.filter((c) => c.career === selectedCareer);
  }, [commissions, selectedCareer]);

  const filteredExamTables = useMemo(() => {
    if (selectedCareer === 'TODAS') return examTables;
    return examTables.filter((t) => t.career === selectedCareer);
  }, [examTables, selectedCareer]);

  const [subjectCode, setSubjectCode] = useState(
    filteredSubjects[0]?.code ?? '',
  );
  const [comCode, setComCode] = useState('K3099');
  const [shift, setShift] = useState<'Mañana' | 'Tarde' | 'Noche'>('Noche');
  const [schedule, setSchedule] = useState('Mié 18:30–21:30');
  const [professor, setProfessor] = useState('Ing. Sofía Castellanos');
  const [room, setRoom] = useState('Pabellón Central · Aula 215');
  const [capacity, setCapacity] = useState(35);

  const [examSubjectCode, setExamSubjectCode] = useState(
    filteredSubjects[0]?.code ?? '',
  );
  const [examDate, setExamDate] = useState('2026-12-19');
  const [examTime, setExamTime] = useState('14:00 hs');
  const [examTribunal, setExamTribunal] = useState(
    'Dr. H. Ferreyra · Ing. A. Paz',
  );
  const [examRoom, setExamRoom] = useState('Pabellón Central · Aula 102');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (
      filteredSubjects.length > 0 &&
      !filteredSubjects.some((s) => s.code === subjectCode)
    ) {
      setSubjectCode(filteredSubjects[0].code);
    }
    if (
      filteredSubjects.length > 0 &&
      !filteredSubjects.some((s) => s.code === examSubjectCode)
    ) {
      setExamSubjectCode(filteredSubjects[0].code);
    }
  }, [filteredSubjects, subjectCode, examSubjectCode]);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.code, s])),
    [subjects],
  );

  const handleAddCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectCode) return;
    const targetSubject = subjectMap.get(subjectCode);
    setSaving(true);
    try {
      await onCreateCommission({
        subjectCode,
        career:
          targetSubject?.career ??
          (selectedCareer !== 'TODAS' ? selectedCareer : undefined),
        code: comCode.trim() || 'K9999',
        shift,
        schedule: schedule.trim() || 'A confirmar',
        professor: professor.trim() || 'A designar',
        buildingRoom: room.trim() || 'A confirmar',
        maxCapacity: Number(capacity) || 35,
        period: '2° Cuatrimestre 2026',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examSubjectCode) return;
    const targetSubject = subjectMap.get(examSubjectCode);
    setSaving(true);
    try {
      await onCreateExamTable({
        subjectCode: examSubjectCode,
        career:
          targetSubject?.career ??
          (selectedCareer !== 'TODAS' ? selectedCareer : undefined),
        turnName: 'Turno Noviembre / Diciembre 2026',
        callLabel: '2° Llamado',
        date: examDate,
        time: examTime,
        tribunal: examTribunal,
        room: examRoom,
        allowedConditions: ['Regular', 'Libre'],
        maxCapacity: 40,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Planificación Académica Multi-Carrera · Tabla oferta_academica
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Gestión de Oferta de Comisiones y Mesas de Examen
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {careers.length > 0 && (
              <select
                value={selectedCareer}
                onChange={(e) => setSelectedCareer(e.target.value)}
                aria-label="Filtrar por carrera"
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
              >
                <option value="TODAS">
                  Todas las carreras ({careers.length})
                </option>
                {careers.map((car) => (
                  <option key={car} value={car}>
                    {car}
                  </option>
                ))}
              </select>
            )}

            <IonSegment
              value={activeTab}
              onIonChange={(e) =>
                setActiveTab(
                  (e.detail.value as 'comisiones' | 'mesas') ?? 'comisiones',
                )
              }
              className="bg-slate-100 rounded-lg p-0.5 w-auto"
            >
              <IonSegmentButton value="comisiones" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Comisiones ({filteredCommissions.length})
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="mesas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Mesas ({filteredExamTables.length})
                </IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
          {activeTab === 'comisiones' ? (
            <>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Abrir Nueva Comisión
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Se insertará en Supabase y quedará disponible en Autogestión.
              </p>
              <form onSubmit={handleAddCommission} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Asignatura
                  </label>
                  <select
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    {filteredSubjects.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} · {s.name}
                        {selectedCareer === 'TODAS' && s.career
                          ? ` (${s.career})`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Código Comisión
                    </label>
                    <input
                      type="text"
                      value={comCode}
                      onChange={(e) => setComCode(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Turno
                    </label>
                    <select
                      value={shift}
                      onChange={(e) =>
                        setShift(e.target.value as 'Mañana' | 'Tarde' | 'Noche')
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="Mañana">Mañana</option>
                      <option value="Tarde">Tarde</option>
                      <option value="Noche">Noche</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Días y Horarios
                  </label>
                  <input
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Docente Titular
                  </label>
                  <input
                    type="text"
                    value={professor}
                    onChange={(e) => setProfessor(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Edificio / Aula
                    </label>
                    <input
                      type="text"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Cupo
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={capacity}
                      onChange={(e) => setCapacity(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <IonButton
                  type="submit"
                  expand="block"
                  disabled={saving || filteredSubjects.length === 0}
                  className="normal-case text-xs font-semibold h-10"
                >
                  <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
                  {saving ? 'Publicando...' : 'Publicar Comisión'}
                </IonButton>
              </form>
            </>
          ) : (
            <>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Crear Mesa de Examen
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Habilita un nuevo llamado para inscripción estudiantil.
              </p>
              <form onSubmit={handleAddExam} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Asignatura
                  </label>
                  <select
                    value={examSubjectCode}
                    onChange={(e) => setExamSubjectCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    {filteredSubjects.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} · {s.name}
                        {selectedCareer === 'TODAS' && s.career
                          ? ` (${s.career})`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Fecha
                    </label>
                    <input
                      type="date"
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Hora
                    </label>
                    <input
                      type="text"
                      value={examTime}
                      onChange={(e) => setExamTime(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Tribunal Evaluador
                  </label>
                  <input
                    type="text"
                    value={examTribunal}
                    onChange={(e) => setExamTribunal(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Aula Asignada
                  </label>
                  <input
                    type="text"
                    value={examRoom}
                    onChange={(e) => setExamRoom(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <IonButton
                  type="submit"
                  expand="block"
                  disabled={saving || filteredSubjects.length === 0}
                  className="normal-case text-xs font-semibold h-10"
                >
                  <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
                  {saving ? 'Abriendo...' : 'Abrir Mesa de Examen'}
                </IonButton>
              </form>
            </>
          )}
        </section>

        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            {activeTab === 'comisiones' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Comisión</th>
                    <th className="py-3 px-4">Asignatura y Carrera</th>
                    <th className="py-3 px-4">Horario y Aula</th>
                    <th className="py-3 px-4">Docente</th>
                    <th className="py-3 px-5 text-right">Inscriptos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredCommissions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 px-6 text-center text-sm text-slate-500"
                      >
                        Sin comisiones publicadas para el filtro seleccionado.
                      </td>
                    </tr>
                  ) : (
                    filteredCommissions.map((com) => {
                      const sub = subjectMap.get(com.subjectCode);
                      const careerLabel = com.career ?? sub?.career;
                      return (
                        <tr key={com.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-5 font-mono text-xs font-semibold text-sky-800 whitespace-nowrap">
                            {com.code} · {com.shift}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-900">
                              {sub?.name ?? com.subjectCode}
                            </div>
                            {careerLabel && (
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {careerLabel}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {com.schedule} · {com.buildingRoom}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-700">
                            {com.professor}
                          </td>
                          <td className="py-3 px-5 text-right font-mono tabular-nums text-xs font-semibold text-slate-900">
                            {com.enrolledCount}/{com.maxCapacity}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Fecha</th>
                    <th className="py-3 px-4">Asignatura y Carrera</th>
                    <th className="py-3 px-4">Tribunal y Aula</th>
                    <th className="py-3 px-5 text-right">Inscriptos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredExamTables.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 px-6 text-center text-sm text-slate-500"
                      >
                        Sin mesas de examen abiertas para el filtro seleccionado.
                      </td>
                    </tr>
                  ) : (
                    filteredExamTables.map((table) => {
                      const sub = subjectMap.get(table.subjectCode);
                      const careerLabel = table.career ?? sub?.career;
                      return (
                        <tr key={table.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-5 font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                            {formatDateAr(table.date)} · {table.time}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-900">
                              <span className="font-mono text-xs text-sky-800 mr-1.5">
                                {table.subjectCode}
                              </span>
                              {sub?.name}
                            </div>
                            {careerLabel && (
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {careerLabel}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {table.tribunal} · {table.room}
                          </td>
                          <td className="py-3 px-5 text-right font-mono tabular-nums text-xs font-semibold text-slate-900">
                            {table.enrolledCount}/{table.maxCapacity}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

interface ManagementStudentsViewProps {
  students: CampusStudentSummary[];
}

export function ManagementStudentsView({
  students,
}: ManagementStudentsViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCareer, setSelectedCareer] = useState<string>('TODAS');

  const careers = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.career) set.add(s.career);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [students]);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesCareer =
        selectedCareer === 'TODAS' || s.career === selectedCareer;
      const matchesQuery =
        query.trim() === '' ||
        s.fullName.toLowerCase().includes(query.toLowerCase()) ||
        s.legajo.includes(query) ||
        s.dni.includes(query) ||
        s.career.toLowerCase().includes(query.toLowerCase());
      return matchesCareer && matchesQuery;
    });
  }, [students, query, selectedCareer]);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Registro Central de Alumnos Multi-Carrera · Tabla usuarios
          </p>
          <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
            Padrón General de Estudiantes ({filtered.length})
          </h1>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {careers.length > 0 && (
            <select
              value={selectedCareer}
              onChange={(e) => setSelectedCareer(e.target.value)}
              aria-label="Filtrar alumnos por carrera"
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
            >
              <option value="TODAS">Todas las carreras ({careers.length})</option>
              {careers.map((car) => (
                <option key={car} value={car}>
                  {car}
                </option>
              ))}
            </select>
          )}
          <div className="w-full sm:w-72 border border-slate-300 rounded-lg overflow-hidden">
            <IonSearchbar
              value={query}
              onIonInput={(e) => setQuery(String(e.detail.value ?? ''))}
              placeholder="Buscar legajo, DNI o apellido..."
              debounce={150}
              className="nexo-searchbar text-sm"
            />
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-3 px-6">Legajo</th>
                <th className="py-3 px-4">Apellido y Nombre</th>
                <th className="py-3 px-4">DNI</th>
                <th className="py-3 px-4">Carrera</th>
                <th className="py-3 px-4">Regularidad</th>
                <th className="py-3 px-4 text-right">Aprobadas</th>
                <th className="py-3 px-6 text-right">Promedio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 px-6 text-center text-sm text-slate-500"
                  >
                    No se encontraron estudiantes registrados.
                  </td>
                </tr>
              ) : (
                filtered.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-6 font-mono tabular-nums text-xs font-semibold text-sky-800 whitespace-nowrap">
                      {st.legajo}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {st.fullName}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600">
                      {st.dni}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {st.career} (Coh. {st.cohort})
                    </td>
                    <td className="py-3 px-4">
                      <StatusText
                        variant={
                          st.regularity.includes('Regular')
                            ? 'aprobada'
                            : 'regular'
                        }
                        label={st.regularity}
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                      {st.approvedCount}
                    </td>
                    <td className="py-3 px-6 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {st.average.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}