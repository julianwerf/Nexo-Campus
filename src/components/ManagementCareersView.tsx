import {
  IonButton,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
} from '@ionic/react';
import {
  addOutline,
  cloudDownloadOutline,
  copyOutline,
  createOutline,
  trashOutline,
} from 'ionicons/icons';
import { useEffect, useMemo, useState } from 'react';
import { CGE_PLANS_SQL } from '../services/academicService';
import { CGE_CAREER_SPECS, CGE_SUBJECTS } from '../services/cgePlansData';
import { Career, Subject, TermType } from '../types/academic';

interface ManagementCareersViewProps {
  careers: Career[];
  subjects: Subject[];
  onCreateCareer: (data: Omit<Career, 'id'>) => Promise<void>;
  onUpdateCareer: (career: Career) => Promise<void>;
  onDeleteCareer: (careerId: string) => Promise<void>;
  onCreateSubject: (subject: Subject) => Promise<void>;
  onUpdateSubject: (subject: Subject) => Promise<void>;
  onDeleteSubject: (code: string) => Promise<void>;
  onImportCgePlans?: () => Promise<void>;
}

export function ManagementCareersView({
  careers,
  subjects,
  onCreateCareer,
  onUpdateCareer,
  onDeleteCareer,
  onCreateSubject,
  onUpdateSubject,
  onDeleteSubject,
  onImportCgePlans,
}: ManagementCareersViewProps) {
  const [activeTab, setActiveTab] = useState<'carreras' | 'materias'>(
    'carreras',
  );
  const [saving, setSaving] = useState(false);
  const [importingCge, setImportingCge] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const missingCgeSummary = useMemo(() => {
    const existingSubjectCodes = new Set(subjects.map((s) => s.code));
    const missingSubjects = CGE_SUBJECTS.filter(
      (s) => !existingSubjectCodes.has(s.code),
    ).length;
    const missingCareers = CGE_CAREER_SPECS.filter(
      (spec) =>
        !careers.some(
          (c) =>
            c.code.toUpperCase() === spec.code.toUpperCase() ||
            c.name.toLowerCase() === spec.name.toLowerCase(),
        ),
    ).length;
    const missingCorrelatives = CGE_SUBJECTS.some((expected) => {
      const current = subjects.find((s) => s.code === expected.code);
      if (!current) return false;
      return (
        current.reqRegularToEnroll.length !==
          expected.reqRegularToEnroll.length ||
        current.reqApprovedToEnroll.length !==
          expected.reqApprovedToEnroll.length ||
        current.reqApprovedToPassFinal.length !==
          expected.reqApprovedToPassFinal.length
      );
    });
    return {
      needsSync:
        missingCareers > 0 || missingSubjects > 0 || missingCorrelatives,
      missingCareers,
      missingSubjects,
    };
  }, [careers, subjects]);

  const handleImportCge = async () => {
    if (!onImportCgePlans) return;
    setImportingCge(true);
    try {
      await onImportCgePlans();
    } finally {
      setImportingCge(false);
    }
  };

  const handleCopyCgeSql = async () => {
    try {
      await navigator.clipboard.writeText(CGE_PLANS_SQL);
      setSqlCopied(true);
      setTimeout(() => setSqlCopied(false), 3000);
    } catch {
      // Clipboard blocked
    }
  };

  // Career form state
  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [carCode, setCarCode] = useState('');
  const [carName, setCarName] = useState('');
  const [carFaculty, setCarFaculty] = useState(
    'Facultad de Ingeniería y Ciencias Exactas',
  );
  const [carPlan, setCarPlan] = useState('Plan 2026 · Res. CS');
  const [carYears, setCarYears] = useState(5);
  const [carCampus, setCarCampus] = useState('Campus Central');

  // Subject filter & form state
  const [selectedCareerFilter, setSelectedCareerFilter] =
    useState<string>('TODAS');
  const [editingSubjectCode, setEditingSubjectCode] = useState<string | null>(
    null,
  );
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subCareer, setSubCareer] = useState(careers[0]?.name ?? '');
  const [subYear, setSubYear] = useState(1);
  const [subTerm, setSubTerm] = useState<TermType>('1° Cuatrimestre');
  const [subHours, setSubHours] = useState(4);
  const [subCredits, setSubCredits] = useState(6);
  const [subElective, setSubElective] = useState(false);
  const [reqRegular, setReqRegular] = useState<string[]>([]);
  const [reqApproved, setReqApproved] = useState<string[]>([]);
  const [reqFinal, setReqFinal] = useState<string[]>([]);

  useEffect(() => {
    if (careers.length > 0 && !careers.some((c) => c.name === subCareer)) {
      setSubCareer(careers[0].name);
    }
  }, [careers, subCareer]);

  const filteredSubjects = useMemo(() => {
    const list =
      selectedCareerFilter === 'TODAS'
        ? subjects
        : subjects.filter((s) => s.career === selectedCareerFilter);
    return [...list].sort(
      (a, b) => a.year - b.year || a.code.localeCompare(b.code),
    );
  }, [subjects, selectedCareerFilter]);

  const availableCorrelatives = useMemo(() => {
    return subjects.filter(
      (s) =>
        s.code !== subCode.trim().toUpperCase() &&
        (!subCareer || s.career === subCareer),
    );
  }, [subjects, subCode, subCareer]);

  const resetCareerForm = () => {
    setEditingCareerId(null);
    setCarCode('');
    setCarName('');
    setCarFaculty('Facultad de Ingeniería y Ciencias Exactas');
    setCarPlan('Plan 2026 · Res. CS');
    setCarYears(5);
    setCarCampus('Campus Central');
  };

  const resetSubjectForm = () => {
    setEditingSubjectCode(null);
    setSubCode('');
    setSubName('');
    setSubCareer(careers[0]?.name ?? '');
    setSubYear(1);
    setSubTerm('1° Cuatrimestre');
    setSubHours(4);
    setSubCredits(6);
    setSubElective(false);
    setReqRegular([]);
    setReqApproved([]);
    setReqFinal([]);
  };

  const handleSubmitCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!carCode.trim() || !carName.trim()) return;
    setSaving(true);
    try {
      if (editingCareerId) {
        await onUpdateCareer({
          id: editingCareerId,
          code: carCode.trim().toUpperCase(),
          name: carName.trim(),
          faculty: carFaculty.trim(),
          planCode: carPlan.trim(),
          durationYears: Number(carYears) || 5,
          campus: carCampus.trim() || 'Campus Central',
        });
      } else {
        await onCreateCareer({
          code: carCode.trim().toUpperCase(),
          name: carName.trim(),
          faculty: carFaculty.trim(),
          planCode: carPlan.trim(),
          durationYears: Number(carYears) || 5,
          campus: carCampus.trim() || 'Campus Central',
        });
      }
      resetCareerForm();
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subCode.trim() || !subName.trim()) return;
    setSaving(true);
    try {
      const payload: Subject = {
        code: editingSubjectCode ?? subCode.trim().toUpperCase(),
        name: subName.trim(),
        career: subCareer || careers[0]?.name,
        year: Number(subYear) || 1,
        term: subTerm,
        weeklyHours: Number(subHours) || 4,
        credits: Number(subCredits) || 6,
        isElective: subElective,
        reqRegularToEnroll: reqRegular,
        reqApprovedToEnroll: reqApproved,
        reqApprovedToPassFinal: reqFinal,
      };
      if (editingSubjectCode) {
        await onUpdateSubject(payload);
      } else {
        await onCreateSubject(payload);
      }
      resetSubjectForm();
    } finally {
      setSaving(false);
    }
  };

  const toggleCodeInList = (
    code: string,
    list: string[],
    setter: (next: string[]) => void,
  ) => {
    if (list.includes(code)) {
      setter(list.filter((c) => c !== code));
    } else {
      setter([...list, code]);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Administración Académica · Propuestas Formativas y Planes
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Gestión de Carreras, Asignaturas y Correlativas
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onImportCgePlans && (
              <IonButton
                type="button"
                size="small"
                fill={missingCgeSummary.needsSync ? 'solid' : 'outline'}
                color={missingCgeSummary.needsSync ? 'primary' : 'medium'}
                disabled={importingCge}
                onClick={() => void handleImportCge()}
                className="normal-case text-xs font-semibold"
              >
                <IonIcon
                  slot="start"
                  icon={cloudDownloadOutline}
                  aria-hidden="true"
                />
                {importingCge
                  ? 'Cargando Planes...'
                  : missingCgeSummary.needsSync
                  ? 'Cargar Planes CGE (PET · TSG · TSTA · TSMI)'
                  : 'Re-sincronizar Planes CGE'}
              </IonButton>
            )}

            <IonButton
              type="button"
              size="small"
              fill="outline"
              color="medium"
              onClick={() => void handleCopyCgeSql()}
              className="normal-case text-xs font-medium"
            >
              <IonIcon slot="start" icon={copyOutline} aria-hidden="true" />
              {sqlCopied ? 'SQL copiado' : 'Copiar SQL Planes'}
            </IonButton>

            <IonSegment
              value={activeTab}
              onIonChange={(e) =>
                setActiveTab(
                  (e.detail.value as 'carreras' | 'materias') ?? 'carreras',
                )
              }
              className="bg-slate-100 rounded-lg p-0.5 w-auto"
            >
              <IonSegmentButton value="carreras" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-3">
                  Carreras ({careers.length})
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="materias" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-3">
                  Asignaturas ({subjects.length})
                </IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>
        </div>

        {missingCgeSummary.needsSync && (
          <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-sky-900 bg-sky-50/70 border border-sky-200 rounded-lg px-4 py-3">
            <div>
              <p className="font-semibold">
                Hay planes oficiales CGE pendientes de carga o sincronización
                (PET, TSG, TSTA y TSMI).
              </p>
              <p className="text-sky-800 mt-0.5">
                Faltan {missingCgeSummary.missingCareers} carreras y{' '}
                {missingCgeSummary.missingSubjects} asignaturas con sus
                correlatividades. Usá el botón &ldquo;Cargar Planes CGE&rdquo;
                para importarlos automáticamente.
              </p>
            </div>
          </div>
        )}
      </section>

      {activeTab === 'carreras' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {editingCareerId ? 'Editar Carrera' : 'Agregar Nueva Carrera'}
              </h2>
              {editingCareerId && (
                <button
                  type="button"
                  onClick={resetCareerForm}
                  className="text-xs text-sky-800 hover:underline cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Las carreras habilitadas aparecen en el registro de alumnos y en
              la oferta académica.
            </p>

            <form onSubmit={handleSubmitCareer} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Código *
                  </label>
                  <input
                    type="text"
                    required
                    value={carCode}
                    onChange={(e) => setCarCode(e.target.value)}
                    placeholder="LIC-26"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Duración (años)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={carYears}
                    onChange={(e) => setCarYears(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre de la Carrera *
                </label>
                <input
                  type="text"
                  required
                  value={carName}
                  onChange={(e) => setCarName(e.target.value)}
                  placeholder="Ej: Licenciatura en Ciencia de Datos"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Facultad / Departamento
                </label>
                <input
                  type="text"
                  value={carFaculty}
                  onChange={(e) => setCarFaculty(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Plan / Resolución
                  </label>
                  <input
                    type="text"
                    value={carPlan}
                    onChange={(e) => setCarPlan(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sede Principal
                  </label>
                  <input
                    type="text"
                    value={carCampus}
                    onChange={(e) => setCarCampus(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <IonButton
                type="submit"
                expand="block"
                disabled={saving}
                className="normal-case text-xs font-semibold h-10"
              >
                <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
                {saving
                  ? 'Guardando...'
                  : editingCareerId
                  ? 'Guardar Cambios'
                  : 'Agregar Carrera'}
              </IonButton>
            </form>
          </section>

          <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Código</th>
                    <th className="py-3 px-4">Carrera y Plan</th>
                    <th className="py-3 px-4">Sede</th>
                    <th className="py-3 px-4 text-right">Materias</th>
                    <th className="py-3 px-5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {careers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-10 px-6 text-center text-sm text-slate-500"
                      >
                        No hay carreras registradas todavía.
                      </td>
                    </tr>
                  ) : (
                    careers.map((car) => {
                      const subCount = subjects.filter(
                        (s) => s.career === car.name,
                      ).length;
                      return (
                        <tr key={car.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-5 font-mono text-xs font-semibold text-sky-800 whitespace-nowrap">
                            {car.code}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900">
                              {car.name}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {car.faculty} · {car.planCode} ({car.durationYears}{' '}
                              años)
                            </p>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {car.campus}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-slate-900">
                            {subCount}
                          </td>
                          <td className="py-3 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCareerId(car.id);
                                  setCarCode(car.code);
                                  setCarName(car.name);
                                  setCarFaculty(car.faculty);
                                  setCarPlan(car.planCode);
                                  setCarYears(car.durationYears);
                                  setCarCampus(car.campus);
                                }}
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                                title="Editar carrera"
                              >
                                <IonIcon icon={createOutline} className="text-sm" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void onDeleteCareer(car.id)}
                                className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                                title="Eliminar carrera"
                              >
                                <IonIcon icon={trashOutline} className="text-sm" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {editingSubjectCode
                  ? `Editar ${editingSubjectCode}`
                  : 'Agregar Asignatura'}
              </h2>
              {editingSubjectCode && (
                <button
                  type="button"
                  onClick={resetSubjectForm}
                  className="text-xs text-sky-800 hover:underline cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitSubject} className="mt-4 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Código *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingSubjectCode)}
                    value={subCode}
                    onChange={(e) => setSubCode(e.target.value)}
                    placeholder="DAT-101"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg disabled:bg-slate-100"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    placeholder="Nombre de la materia"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Carrera
                </label>
                <select
                  value={subCareer}
                  onChange={(e) => setSubCareer(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {careers.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Año
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={subYear}
                    onChange={(e) => setSubYear(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Régimen
                  </label>
                  <select
                    value={subTerm}
                    onChange={(e) => setSubTerm(e.target.value as TermType)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="1° Cuatrimestre">1° Cuatrimestre</option>
                    <option value="2° Cuatrimestre">2° Cuatrimestre</option>
                    <option value="Anual">Anual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Horas / sem
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={subHours}
                    onChange={(e) => setSubHours(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Créditos
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={subCredits}
                    onChange={(e) => setSubCredits(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={subElective}
                  onChange={(e) => setSubElective(e.target.checked)}
                />
                <span>Asignatura Optativa / Electiva</span>
              </label>

              {availableCorrelatives.length > 0 && (
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Correlativas para cursar (Regularizada)
                  </p>
                  <div className="max-h-24 overflow-y-auto flex flex-wrap gap-1.5">
                    {availableCorrelatives.map((c) => {
                      const active = reqRegular.includes(c.code);
                      return (
                        <button
                          key={`reg-${c.code}`}
                          type="button"
                          onClick={() =>
                            toggleCodeInList(c.code, reqRegular, setReqRegular)
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-mono border cursor-pointer ${
                            active
                              ? 'bg-sky-700 text-white border-sky-700'
                              : 'bg-slate-50 text-slate-700 border-slate-300'
                          }`}
                        >
                          {c.code}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs font-semibold text-slate-800 pt-1">
                    Correlativas para cursar (Final aprobado requerido)
                  </p>
                  <div className="max-h-24 overflow-y-auto flex flex-wrap gap-1.5">
                    {availableCorrelatives.map((c) => {
                      const active = reqApproved.includes(c.code);
                      return (
                        <button
                          key={`app-${c.code}`}
                          type="button"
                          onClick={() =>
                            toggleCodeInList(
                              c.code,
                              reqApproved,
                              setReqApproved,
                            )
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-mono border cursor-pointer ${
                            active
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-slate-50 text-slate-700 border-slate-300'
                          }`}
                        >
                          {c.code}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs font-semibold text-slate-800 pt-1">
                    Correlativas para final (Aprobada)
                  </p>
                  <div className="max-h-24 overflow-y-auto flex flex-wrap gap-1.5">
                    {availableCorrelatives.map((c) => {
                      const active = reqFinal.includes(c.code);
                      return (
                        <button
                          key={`fin-${c.code}`}
                          type="button"
                          onClick={() =>
                            toggleCodeInList(c.code, reqFinal, setReqFinal)
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-mono border cursor-pointer ${
                            active
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-slate-50 text-slate-700 border-slate-300'
                          }`}
                        >
                          {c.code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <IonButton
                type="submit"
                expand="block"
                disabled={saving}
                className="normal-case text-xs font-semibold h-10"
              >
                <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
                {saving
                  ? 'Guardando...'
                  : editingSubjectCode
                  ? 'Guardar Cambios'
                  : 'Crear Asignatura'}
              </IonButton>
            </form>
          </section>

          <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Plan de Estudios ({filteredSubjects.length} materias)
              </h2>
              <select
                value={selectedCareerFilter}
                onChange={(e) => setSelectedCareerFilter(e.target.value)}
                aria-label="Filtrar materias por carrera"
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg"
              >
                <option value="TODAS">Todas las carreras</option>
                {careers.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Código</th>
                    <th className="py-3 px-4">Asignatura y Carrera</th>
                    <th className="py-3 px-4">Año / Régimen</th>
                    <th className="py-3 px-4">Correlativas</th>
                    <th className="py-3 px-5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredSubjects.map((sub) => (
                    <tr key={sub.code} className="hover:bg-slate-50/70">
                      <td className="py-3 px-5 font-mono text-xs font-semibold text-sky-800 whitespace-nowrap">
                        {sub.code}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{sub.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {sub.career}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {sub.year}° Año · {sub.term}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600 space-y-0.5">
                        {sub.reqRegularToEnroll.length === 0 &&
                        sub.reqApprovedToEnroll.length === 0 &&
                        sub.reqApprovedToPassFinal.length === 0 ? (
                          <span className="text-slate-400">Sin correlativas</span>
                        ) : (
                          <>
                            {sub.reqRegularToEnroll.length > 0 && (
                              <p>
                                <span className="text-sky-800 font-semibold">
                                  Cursar (R):
                                </span>{' '}
                                {sub.reqRegularToEnroll.join(', ')}
                              </p>
                            )}
                            {sub.reqApprovedToEnroll.length > 0 && (
                              <p>
                                <span className="text-amber-700 font-semibold">
                                  Cursar (A):
                                </span>{' '}
                                {sub.reqApprovedToEnroll.join(', ')}
                              </p>
                            )}
                            {sub.reqApprovedToPassFinal.length > 0 && (
                              <p>
                                <span className="text-emerald-700 font-semibold">
                                  Final (A):
                                </span>{' '}
                                {sub.reqApprovedToPassFinal.join(', ')}
                              </p>
                            )}
                          </>
                        )}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubjectCode(sub.code);
                              setSubCode(sub.code);
                              setSubName(sub.name);
                              setSubCareer(sub.career ?? careers[0]?.name ?? '');
                              setSubYear(sub.year);
                              setSubTerm(sub.term);
                              setSubHours(sub.weeklyHours);
                              setSubCredits(sub.credits);
                              setSubElective(Boolean(sub.isElective));
                              setReqRegular(sub.reqRegularToEnroll);
                              setReqApproved(sub.reqApprovedToEnroll);
                              setReqFinal(sub.reqApprovedToPassFinal);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                            title="Editar asignatura"
                          >
                            <IonIcon icon={createOutline} className="text-sm" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteSubject(sub.code)}
                            className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                            title="Eliminar asignatura"
                          >
                            <IonIcon icon={trashOutline} className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
