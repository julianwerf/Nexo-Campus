import {
  IonButton,
  IonIcon,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
} from '@ionic/react';
import {
  addOutline,
  alertCircleOutline,
  checkmarkOutline,
  closeOutline,
  copyOutline,
  createOutline,
  personAddOutline,
  refreshOutline,
  trashOutline,
} from 'ionicons/icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { SUPABASE_USERS_MIGRATION_SQL } from '../services/academicService';
import {
  AccountApprovalStatus,
  AdminCreateUserPayload,
  CampusStudentSummary,
  Career,
  Commission,
  ExamTable,
  Subject,
  UserRole,
} from '../types/academic';
import { formatDateAr } from '../utils/correlatives';
import { StatusText } from './StatusText';

interface ManagementOfferViewProps {
  subjects: Subject[];
  commissions: Commission[];
  examTables: ExamTable[];
  teachers?: CampusStudentSummary[];
  isAdmin?: boolean;
  onCreateCommission: (
    commission: Omit<Commission, 'id' | 'enrolledCount'>,
  ) => Promise<void>;
  onCreateExamTable: (
    table: Omit<ExamTable, 'id' | 'enrolledCount'>,
  ) => Promise<void>;
  onDeleteCommission?: (commissionId: string) => Promise<void>;
  onDeleteExamTable?: (examTableId: string) => Promise<void>;
  onGenerateBaseOffer?: (careerFilter?: string) => Promise<void>;
}

export function ManagementOfferView({
  subjects,
  commissions,
  examTables,
  teachers = [],
  isAdmin = false,
  onCreateCommission,
  onCreateExamTable,
  onDeleteCommission,
  onDeleteExamTable,
  onGenerateBaseOffer,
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
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [professor, setProfessor] = useState('Ing. Martín Echeverría');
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
  const [generatingOffer, setGeneratingOffer] = useState(false);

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
        professorId: selectedTeacherId || null,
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
        professorId: selectedTeacherId || null,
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
              Planificación Académica Multi-Carrera · Oferta de Cursadas y Mesas
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Gestión de Oferta de Comisiones y Mesas de Examen
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            {isAdmin && onGenerateBaseOffer && (
              <IonButton
                type="button"
                size="small"
                fill="outline"
                disabled={generatingOffer || subjects.length === 0}
                onClick={async () => {
                  setGeneratingOffer(true);
                  try {
                    await onGenerateBaseOffer(selectedCareer);
                  } finally {
                    setGeneratingOffer(false);
                  }
                }}
                className="normal-case text-xs font-semibold"
              >
                <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
                {generatingOffer
                  ? 'Publicando oferta...'
                  : 'Publicar Oferta Base (Cursadas y Mesas)'}
              </IonButton>
            )}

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
                Se publicará de inmediato en Autogestión Estudiantil.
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

                {teachers.length > 0 && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Asignar Docente Registrado
                    </label>
                    <select
                      value={selectedTeacherId}
                      onChange={(e) => {
                        const tid = e.target.value;
                        setSelectedTeacherId(tid);
                        const found = teachers.find((t) => t.id === tid);
                        if (found) setProfessor(found.fullName);
                      }}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="">Personalizado / Manual</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.fullName} ({t.legajo})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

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
                    {isAdmin && <th className="py-3 px-4 text-right">Acción</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredCommissions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isAdmin ? 6 : 5}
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
                          {isAdmin && onDeleteCommission && (
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => void onDeleteCommission(com.id)}
                                className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                                title="Eliminar comisión"
                              >
                                <IonIcon icon={trashOutline} className="text-sm" />
                              </button>
                            </td>
                          )}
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
                    {isAdmin && <th className="py-3 px-4 text-right">Acción</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredExamTables.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isAdmin ? 5 : 4}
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
                          {isAdmin && onDeleteExamTable && (
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => void onDeleteExamTable(table.id)}
                                className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                                title="Eliminar mesa"
                              >
                                <IonIcon icon={trashOutline} className="text-sm" />
                              </button>
                            </td>
                          )}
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
  users: CampusStudentSummary[];
  currentUserId?: string;
  usersError?: string | null;
  careers: Career[];
  commissions: Commission[];
  examTables: ExamTable[];
  subjects: Subject[];
  onRefreshUsers?: () => Promise<void>;
  onUpdateApprovalStatus: (
    user: CampusStudentSummary,
    status: AccountApprovalStatus,
  ) => Promise<void>;
  onCreateUser: (payload: AdminCreateUserPayload) => Promise<void>;
  onUpdateUser: (
    userId: string,
    patch: Partial<CampusStudentSummary>,
  ) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  onAdminEnrollStudent: (params: {
    student: CampusStudentSummary;
    ofertaId: string;
    subjectCode: string;
    tipo: 'cursada' | 'examen_final';
  }) => Promise<void>;
}

type DirectoryTab = 'pendientes' | 'alumno' | 'docente' | 'admin';

export function ManagementStudentsView({
  users,
  currentUserId,
  usersError,
  careers,
  commissions,
  examTables,
  subjects,
  onRefreshUsers,
  onUpdateApprovalStatus,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onAdminEnrollStudent,
}: ManagementStudentsViewProps) {
  const [activeTab, setActiveTab] = useState<DirectoryTab>('pendientes');
  const [query, setQuery] = useState('');
  const [selectedCareer, setSelectedCareer] = useState<string>('TODAS');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState<CampusStudentSummary | null>(
    null,
  );
  const [enrollTarget, setEnrollTarget] = useState<CampusStudentSummary | null>(
    null,
  );
  const [selectedOfertaKey, setSelectedOfertaKey] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  // Create user form state
  const [newRole, setNewRole] = useState<UserRole>('alumno');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('campus123');
  const [newDni, setNewDni] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newLegajo, setNewLegajo] = useState('');
  const [newCareer, setNewCareer] = useState(
    careers[0]?.name ?? 'Ingeniería en Sistemas de Información',
  );
  const [newCampus, setNewCampus] = useState('Campus Central');
  const [newCohort, setNewCohort] = useState(new Date().getFullYear());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void onRefreshUsers?.();
  }, [onRefreshUsers]);

  const handleManualRefresh = async () => {
    if (!onRefreshUsers) return;
    setRefreshing(true);
    try {
      await onRefreshUsers();
    } finally {
      setRefreshing(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_USERS_MIGRATION_SQL);
      setSqlCopied(true);
      setTimeout(() => setSqlCopied(false), 3000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const pendingUsers = useMemo(
    () => users.filter((u) => u.approvalStatus === 'pendiente'),
    [users],
  );
  const studentUsers = useMemo(
    () =>
      users.filter(
        (u) => u.rol === 'alumno' && u.approvalStatus !== 'pendiente',
      ),
    [users],
  );
  const teacherUsers = useMemo(
    () =>
      users.filter(
        (u) => u.rol === 'docente' && u.approvalStatus !== 'pendiente',
      ),
    [users],
  );
  const adminUsers = useMemo(
    () => users.filter((u) => u.rol === 'admin'),
    [users],
  );

  const initializedTabRef = useRef(false);
  useEffect(() => {
    if (!initializedTabRef.current && users.length > 0) {
      initializedTabRef.current = true;
      setActiveTab(pendingUsers.length > 0 ? 'pendientes' : 'alumno');
    }
  }, [pendingUsers.length, users.length]);

  const careerNames = useMemo(() => {
    const set = new Set<string>();
    careers.forEach((c) => set.add(c.name));
    users.forEach((u) => {
      if (u.career) set.add(u.career);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [careers, users]);

  const currentList = useMemo(() => {
    const source =
      activeTab === 'pendientes'
        ? pendingUsers
        : activeTab === 'alumno'
        ? studentUsers
        : activeTab === 'docente'
        ? teacherUsers
        : adminUsers;

    return source.filter((u) => {
      const matchesCareer =
        selectedCareer === 'TODAS' || u.career === selectedCareer;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        q === '' ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.legajo.toLowerCase().includes(q) ||
        u.dni.toLowerCase().includes(q) ||
        u.career.toLowerCase().includes(q);
      return matchesCareer && matchesQuery;
    });
  }, [
    activeTab,
    pendingUsers,
    studentUsers,
    teacherUsers,
    adminUsers,
    selectedCareer,
    query,
  ]);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.code, s.name])),
    [subjects],
  );

  const ofertaOptions = useMemo(() => {
    const list: {
      key: string;
      ofertaId: string;
      subjectCode: string;
      tipo: 'cursada' | 'examen_final';
      label: string;
    }[] = [];
    for (const c of commissions) {
      list.push({
        key: `cursada|${c.id}|${c.subjectCode}`,
        ofertaId: c.id,
        subjectCode: c.subjectCode,
        tipo: 'cursada',
        label: `Cursada · ${c.subjectCode} ${subjectMap.get(c.subjectCode) ?? ''} (Com. ${c.code})`,
      });
    }
    for (const t of examTables) {
      list.push({
        key: `examen_final|${t.id}|${t.subjectCode}`,
        ofertaId: t.id,
        subjectCode: t.subjectCode,
        tipo: 'examen_final',
        label: `Final · ${t.subjectCode} ${subjectMap.get(t.subjectCode) ?? ''} (${formatDateAr(t.date)})`,
      });
    }
    return list;
  }, [commissions, examTables, subjectMap]);

  useEffect(() => {
    if (ofertaOptions.length > 0 && !selectedOfertaKey) {
      setSelectedOfertaKey(ofertaOptions[0].key);
    }
  }, [ofertaOptions, selectedOfertaKey]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || !newDni.trim()) return;
    setSaving(true);
    try {
      await onCreateUser({
        rol: newRole,
        fullName: newName,
        email: newEmail,
        password: newPassword,
        dni: newDni,
        phone: newPhone,
        legajo: newLegajo,
        career: newCareer,
        campus: newCampus,
        cohort: Number(newCohort) || new Date().getFullYear(),
        approvalStatus: 'aprobado',
      });
      setNewName('');
      setNewEmail('');
      setNewDni('');
      setNewPhone('');
      setNewLegajo('');
      setShowCreateForm(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    try {
      await onUpdateUser(editingUser.id, editingUser);
      setEditingUser(null);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollTarget || !selectedOfertaKey) return;
    const found = ofertaOptions.find((o) => o.key === selectedOfertaKey);
    if (!found) return;
    setSaving(true);
    try {
      await onAdminEnrollStudent({
        student: enrollTarget,
        ofertaId: found.ofertaId,
        subjectCode: found.subjectCode,
        tipo: found.tipo,
      });
      setEnrollTarget(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Control Total de Administración · Aprobaciones y Padrón
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Usuarios, Solicitudes de Registro y Padrón General
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onRefreshUsers && (
              <IonButton
                type="button"
                fill="outline"
                color="medium"
                size="small"
                disabled={refreshing}
                onClick={() => void handleManualRefresh()}
                className="normal-case text-xs font-medium"
              >
                <IonIcon
                  slot="start"
                  icon={refreshOutline}
                  aria-hidden="true"
                />
                {refreshing ? 'Actualizando...' : 'Actualizar'}
              </IonButton>
            )}
            <IonButton
              type="button"
              size="small"
              onClick={() => setShowCreateForm((v) => !v)}
              className="normal-case text-xs font-semibold"
            >
              <IonIcon
                slot="start"
                icon={personAddOutline}
                aria-hidden="true"
              />
              {showCreateForm ? 'Cerrar Formulario' : 'Agregar Estudiante / Docente'}
            </IonButton>
          </div>
        </div>

        {usersError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 space-y-2.5"
          >
            <div className="flex items-start gap-2.5">
              <IonIcon
                icon={alertCircleOutline}
                className="text-base text-red-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1 flex-1">
                <p className="font-semibold">
                  Error de permisos o esquema en Supabase al gestionar usuarios:
                </p>
                <p className="text-red-800">{usersError}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-6">
              <button
                type="button"
                onClick={() => void handleCopySql()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-300 text-red-900 font-semibold hover:bg-red-100 cursor-pointer"
              >
                <IonIcon icon={copyOutline} className="text-sm" />
                {sqlCopied
                  ? 'SQL copiado al portapapeles'
                  : 'Copiar SQL de permisos para Supabase'}
              </button>
              <span className="text-[11px] text-red-700">
                Pegalo en Supabase &gt; SQL Editor y ejecutalo una vez.
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="overflow-x-auto">
            <IonSegment
              value={activeTab}
              onIonChange={(e) =>
                setActiveTab((e.detail.value as DirectoryTab) ?? 'pendientes')
              }
              className="bg-slate-100 rounded-lg p-0.5 w-auto"
            >
              <IonSegmentButton value="pendientes" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Pendientes ({pendingUsers.length})
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="alumno" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Estudiantes ({studentUsers.length})
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="docente" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Docentes ({teacherUsers.length})
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="admin" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Admins ({adminUsers.length})
                </IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {careerNames.length > 0 && (
              <select
                value={selectedCareer}
                onChange={(e) => setSelectedCareer(e.target.value)}
                aria-label="Filtrar usuarios por carrera"
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="TODAS">Todas las carreras</option>
                {careerNames.map((car) => (
                  <option key={car} value={car}>
                    {car}
                  </option>
                ))}
              </select>
            )}
            <div className="w-full sm:w-64 border border-slate-300 rounded-lg overflow-hidden">
              <IonSearchbar
                value={query}
                onIonInput={(e) => setQuery(String(e.detail.value ?? ''))}
                placeholder="Buscar nombre, mail, legajo..."
                debounce={150}
                className="nexo-searchbar text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {showCreateForm && (
        <section className="bg-white border border-sky-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Alta Directa de Usuario (Estudiante, Docente o Administrador)
          </h2>
          <form
            onSubmit={handleCreateSubmit}
            className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rol *
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="alumno">Estudiante</option>
                <option value="docente">Docente</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Apellido y Nombre *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej: Juan Pérez"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Correo Electrónico *
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="usuario@campus.edu.ar"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contraseña Inicial
              </label>
              <input
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                DNI *
              </label>
              <input
                type="text"
                required
                value={newDni}
                onChange={(e) => setNewDni(e.target.value)}
                placeholder="44.000.111"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Legajo (opcional, auto)
              </label>
              <input
                type="text"
                value={newLegajo}
                onChange={(e) => setNewLegajo(e.target.value)}
                placeholder="Auto-generado"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Carrera
              </label>
              <select
                value={newCareer}
                onChange={(e) => setNewCareer(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {careerNames.map((car) => (
                  <option key={car} value={car}>
                    {car}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sede
                </label>
                <input
                  type="text"
                  value={newCampus}
                  onChange={(e) => setNewCampus(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Cohorte
                </label>
                <input
                  type="number"
                  value={newCohort}
                  onChange={(e) => setNewCohort(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2 pt-2">
              <IonButton
                type="button"
                fill="outline"
                color="medium"
                size="small"
                onClick={() => setShowCreateForm(false)}
                className="normal-case text-xs"
              >
                Cancelar
              </IonButton>
              <IonButton
                type="submit"
                size="small"
                disabled={saving}
                className="normal-case text-xs font-semibold"
              >
                {saving ? 'Guardando...' : 'Crear y Aprobar Usuario'}
              </IonButton>
            </div>
          </form>
        </section>
      )}

      {editingUser && (
        <section className="bg-white border border-amber-300 rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Editar Usuario · {editingUser.fullName}
            </h2>
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="text-xs text-slate-500 hover:underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>
          <form
            onSubmit={handleSaveEdit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nombre Completo
              </label>
              <input
                type="text"
                required
                value={editingUser.fullName}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, fullName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Correo Electrónico
              </label>
              <input
                type="email"
                required
                value={editingUser.email}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, email: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                DNI
              </label>
              <input
                type="text"
                value={editingUser.dni}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, dni: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Legajo
              </label>
              <input
                type="text"
                value={editingUser.legajo}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, legajo: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rol
              </label>
              <select
                value={editingUser.rol}
                onChange={(e) =>
                  setEditingUser({
                    ...editingUser,
                    rol: e.target.value as UserRole,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="alumno">Alumno</option>
                <option value="docente">Docente</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Estado de Acceso
              </label>
              <select
                value={editingUser.approvalStatus}
                onChange={(e) =>
                  setEditingUser({
                    ...editingUser,
                    approvalStatus: e.target.value as AccountApprovalStatus,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="aprobado">Aprobado</option>
                <option value="pendiente">Pendiente</option>
                <option value="rechazado">Rechazado / Suspendido</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Carrera
              </label>
              <select
                value={editingUser.career}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, career: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {careerNames.map((car) => (
                  <option key={car} value={car}>
                    {car}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Regularidad / Condición
              </label>
              <input
                type="text"
                value={editingUser.regularity}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, regularity: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2 pt-2">
              <IonButton
                type="button"
                fill="outline"
                color="medium"
                size="small"
                onClick={() => setEditingUser(null)}
                className="normal-case text-xs"
              >
                Cancelar
              </IonButton>
              <IonButton
                type="submit"
                size="small"
                disabled={saving}
                className="normal-case text-xs font-semibold"
              >
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </IonButton>
            </div>
          </form>
        </section>
      )}

      {enrollTarget && (
        <section className="bg-white border border-emerald-300 rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Inscribir Directamente a {enrollTarget.fullName} (
              {enrollTarget.legajo})
            </h2>
            <button
              type="button"
              onClick={() => setEnrollTarget(null)}
              className="text-xs text-slate-500 hover:underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>
          <form
            onSubmit={handleConfirmEnroll}
            className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Seleccionar Comisión o Mesa de Examen
              </label>
              <select
                value={selectedOfertaKey}
                onChange={(e) => setSelectedOfertaKey(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {ofertaOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <IonButton
              type="submit"
              size="small"
              disabled={saving || ofertaOptions.length === 0}
              className="normal-case text-xs font-semibold h-10"
            >
              {saving ? 'Inscribiendo...' : 'Confirmar Inscripción'}
            </IonButton>
          </form>
        </section>
      )}

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Legajo / Rol</th>
                <th className="py-3 px-4">Apellido, Nombre y Correo</th>
                <th className="py-3 px-4">DNI</th>
                <th className="py-3 px-4">Carrera</th>
                <th className="py-3 px-4">Estado</th>
                {activeTab === 'alumno' && (
                  <th className="py-3 px-4 text-right">Aprob. / Prom.</th>
                )}
                <th className="py-3 px-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {currentList.length === 0 ? (
                <tr>
                  <td
                    colSpan={activeTab === 'alumno' ? 7 : 6}
                    className="py-10 px-6 text-center text-sm text-slate-500"
                  >
                    {activeTab === 'pendientes' ? (
                      <div className="space-y-2 max-w-xl mx-auto">
                        <p>No hay solicitudes de registro pendientes de aprobación.</p>
                        {isSupabaseConfigured && (
                          <div className="text-xs text-slate-500 space-y-2 pt-1">
                            <p>
                              Si ya creaste un usuario en Supabase Auth y no aparece acá, ejecutá el script SQL para habilitar permisos y sincronizar usuarios pendientes:
                            </p>
                            <button
                              type="button"
                              onClick={() => void handleCopySql()}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-800 font-medium hover:bg-slate-200 cursor-pointer"
                            >
                              <IonIcon icon={copyOutline} className="text-sm" />
                              {sqlCopied
                                ? 'SQL copiado al portapapeles'
                                : 'Copiar SQL de permisos y sincronización'}
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      'No se encontraron usuarios registrados.'
                    )}
                  </td>
                </tr>
              ) : (
                currentList.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 whitespace-nowrap">
                      <p className="font-mono tabular-nums text-xs font-semibold text-sky-800">
                        {st.legajo}
                      </p>
                      <p className="text-[11px] text-slate-500 uppercase">
                        {st.rol}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">{st.fullName}</p>
                      <p className="text-xs text-slate-500 font-mono">
                        {st.email}
                      </p>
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
                          st.approvalStatus === 'aprobado'
                            ? 'aprobada'
                            : st.approvalStatus === 'pendiente'
                            ? 'regular'
                            : 'desaprobada'
                        }
                        label={
                          st.approvalStatus === 'aprobado'
                            ? st.regularity
                            : st.approvalStatus === 'pendiente'
                            ? 'Pendiente'
                            : 'Rechazado'
                        }
                      />
                    </td>
                    {activeTab === 'alumno' && (
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-900">
                        {st.approvedCount} · {st.average.toFixed(2)}
                      </td>
                    )}
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {st.approvalStatus !== 'aprobado' && (
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdateApprovalStatus(st, 'aprobado')
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                            title="Aprobar acceso"
                          >
                            <IonIcon
                              icon={checkmarkOutline}
                              className="text-sm"
                            />
                            Aprobar
                          </button>
                        )}
                        {st.approvalStatus === 'pendiente' && (
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdateApprovalStatus(st, 'rechazado')
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                            title="Rechazar solicitud"
                          >
                            <IonIcon icon={closeOutline} className="text-sm" />
                            Rechazar
                          </button>
                        )}
                        {st.approvalStatus === 'aprobado' &&
                          st.id !== currentUserId && (
                            <button
                              type="button"
                              onClick={() =>
                                void onUpdateApprovalStatus(st, 'rechazado')
                              }
                              className="px-2 py-1 rounded-lg border border-amber-300 text-amber-800 text-xs font-medium hover:bg-amber-50 cursor-pointer"
                              title="Suspender acceso al campus"
                            >
                              Suspender
                            </button>
                          )}
                        {st.rol === 'alumno' &&
                          st.approvalStatus === 'aprobado' && (
                            <button
                              type="button"
                              onClick={() => setEnrollTarget(st)}
                              className="px-2 py-1 rounded-lg border border-sky-200 text-sky-800 text-xs font-medium hover:bg-sky-50 cursor-pointer"
                              title="Inscribir a cursada o final"
                            >
                              Inscribir
                            </button>
                          )}
                        <button
                          type="button"
                          onClick={() => setEditingUser(st)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Editar usuario"
                        >
                          <IonIcon icon={createOutline} className="text-sm" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteUser(st.id)}
                          className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                          title="Eliminar usuario"
                        >
                          <IonIcon icon={trashOutline} className="text-sm" />
                        </button>
                      </div>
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