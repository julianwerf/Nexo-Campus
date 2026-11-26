/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  IonApp,
  IonContent,
  IonPage,
  IonSpinner,
  IonSplitPane,
  IonToast,
} from '@ionic/react';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import { AcademicHistoryView } from './components/AcademicHistoryView';
import { CertificatesView } from './components/CertificatesView';
import { CurriculumPlanView } from './components/CurriculumPlanView';
import { CursadaEnrollmentView } from './components/CursadaEnrollmentView';
import { DashboardHome } from './components/DashboardHome';
import { FinalExamsView } from './components/FinalExamsView';
import { LoginView } from './components/LoginView';
import { ManagementActaView } from './components/ManagementActaView';
import {
  ManagementOfferView,
  ManagementStudentsView,
} from './components/ManagementOfferAndStudentsView';
import { MobileTabBar } from './components/MobileTabBar';
import {
  DigitalCredentialModal,
  ReceiptModal,
} from './components/ReceiptModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  closeActaInDb,
  createCommissionInDb,
  createExamTableInDb,
  createUserCertificate,
  dropInscripcion,
  enrollInOferta,
  fetchAcademicOffer,
  fetchManagementActas,
  fetchStudentInscripcionesAndHistory,
  fetchStudentsDirectory,
  fetchSubjectsWithCorrelatives,
  fetchUserCertificates,
  fetchUsuarioById,
  updateInscripcionGradeAndState,
} from './services/academicService';
import {
  AcademicActa,
  AcademicRecordEntry,
  ActaRosterRow,
  CampusStudentSummary,
  CertificateRequest,
  CertificateType,
  Commission,
  CourseEnrollment,
  ExamEnrollment,
  ExamTable,
  ReceiptData,
  StudentProfile,
  StudentSection,
  Subject,
  WorkspaceViewMode,
} from './types/academic';
import { computeAcademicStats, formatDateAr } from './utils/correlatives';

const MAIN_CONTENT_ID = 'nexo-main-content';

interface PageShellProps {
  viewMode: WorkspaceViewMode;
  profile: StudentProfile;
  dataLoading: boolean;
  onOpenCredential: () => void;
  onLogout: () => void;
  children: ReactNode;
}

function PageShell({
  viewMode,
  profile,
  dataLoading,
  onOpenCredential,
  onLogout,
  children,
}: PageShellProps) {
  return (
    <IonPage>
      <TopBar
        viewMode={viewMode}
        profile={profile}
        onOpenCredential={onOpenCredential}
        onLogout={onLogout}
      />

      <IonContent className="bg-slate-50">
        <main className="p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto pb-20 md:pb-8">
          {dataLoading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 flex flex-col items-center justify-center gap-3 text-slate-600">
              <IonSpinner name="crescent" color="primary" />
              <p className="text-sm">
                Sincronizando información académica desde Supabase...
              </p>
            </div>
          ) : (
            children
          )}
        </main>
      </IonContent>

      <MobileTabBar viewMode={viewMode} profile={profile} />
    </IonPage>
  );
}

function DashboardHomeRoute({
  student,
  subjects,
  records,
  commissions,
  examTables,
  courseEnrollments,
  examEnrollments,
}: {
  student: StudentProfile;
  subjects: Subject[];
  records: AcademicRecordEntry[];
  commissions: Commission[];
  examTables: ExamTable[];
  courseEnrollments: CourseEnrollment[];
  examEnrollments: ExamEnrollment[];
}) {
  const navigate = useNavigate();
  const handleNavigate = (section: StudentSection) => {
    navigate(`/${section}`);
  };

  return (
    <DashboardHome
      student={student}
      subjects={subjects}
      records={records}
      commissions={commissions}
      examTables={examTables}
      courseEnrollments={courseEnrollments}
      examEnrollments={examEnrollments}
      onNavigate={handleNavigate}
    />
  );
}

export default function App() {
  const [authChecking, setAuthChecking] = useState(true);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>('alumno');

  const [dataLoading, setDataLoading] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [examTables, setExamTables] = useState<ExamTable[]>([]);
  const [records, setRecords] = useState<AcademicRecordEntry[]>([]);
  const [courseEnrollments, setCourseEnrollments] = useState<
    CourseEnrollment[]
  >([]);
  const [examEnrollments, setExamEnrollments] = useState<ExamEnrollment[]>([]);
  const [certificates, setCertificates] = useState<CertificateRequest[]>([]);
  const [actas, setActas] = useState<AcademicActa[]>([]);
  const [campusStudents, setCampusStudents] = useState<CampusStudentSummary[]>(
    [],
  );

  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);
  const [credentialOpen, setCredentialOpen] = useState(false);

  const loadWorkspaceData = useCallback(async (userProfile: StudentProfile) => {
    setDataLoading(true);
    try {
      const [loadedSubjects, offer] = await Promise.all([
        fetchSubjectsWithCorrelatives(),
        fetchAcademicOffer(),
      ]);
      setSubjects(loadedSubjects);
      setCommissions(offer.commissions);
      setExamTables(offer.examTables);

      if (userProfile.rol === 'alumno') {
        const [studentData, certs] = await Promise.all([
          fetchStudentInscripcionesAndHistory(userProfile.id),
          fetchUserCertificates(userProfile.id),
        ]);
        setCourseEnrollments(studentData.courseEnrollments);
        setExamEnrollments(studentData.examEnrollments);
        setRecords(studentData.records);
        setCertificates(certs);
      } else if (userProfile.rol === 'docente') {
        const loadedActas = await fetchManagementActas(userProfile);
        setActas(loadedActas);
      } else {
        const [studentData, certs, loadedActas, students] = await Promise.all([
          fetchStudentInscripcionesAndHistory(userProfile.id),
          fetchUserCertificates(userProfile.id),
          fetchManagementActas(userProfile),
          fetchStudentsDirectory(),
        ]);
        setCourseEnrollments(studentData.courseEnrollments);
        setExamEnrollments(studentData.examEnrollments);
        setRecords(studentData.records);
        setCertificates(certs);
        setActas(loadedActas);
        setCampusStudents(students);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Error al sincronizar datos académicos desde Supabase.';
      setToastMsg(message);
    } finally {
      setDataLoading(false);
    }
  }, []);

  const applyAuthenticatedProfile = useCallback(
    (userProfile: StudentProfile) => {
      setProfile(userProfile);
      setViewMode(userProfile.rol === 'alumno' ? 'alumno' : 'gestion');
      void loadWorkspaceData(userProfile);
    },
    [loadWorkspaceData],
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    const client = supabase;
    let active = true;

    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await client.auth.getSession();
        if (session?.user && active) {
          const userProfile = await fetchUsuarioById(
            session.user.id,
            session.user.email ?? undefined,
          );
          if (active) {
            applyAuthenticatedProfile(userProfile);
          }
        }
      } catch (err) {
        if (active) {
          setToastMsg(
            err instanceof Error ? err.message : 'Sesión expirada o inválida.',
          );
        }
      } finally {
        if (active) setAuthChecking(false);
      }
    };

    void initSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [applyAuthenticatedProfile]);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setProfile(null);
  };

  const handleEnrollCommission = async (
    subject: Subject,
    commission: Commission,
  ) => {
    if (!profile) return;
    setBusyActionId(commission.id);
    try {
      const res = await enrollInOferta({
        usuarioId: profile.id,
        ofertaId: commission.id,
        subjectCode: subject.code,
        tipo: 'cursada',
        condicion: 'Cursando',
        currentEnrolledCount: commission.enrolledCount,
      });

      const newEnrollment: CourseEnrollment = {
        id: res.enrollmentId,
        subjectCode: subject.code,
        commissionId: commission.id,
        enrolledAt: res.enrolledAt,
        receiptCode: res.receiptCode,
        status: 'Activa',
      };

      setCourseEnrollments((prev) => [newEnrollment, ...prev]);
      setCommissions((prev) =>
        prev.map((c) =>
          c.id === commission.id
            ? { ...c, enrolledCount: c.enrolledCount + 1 }
            : c,
        ),
      );

      setActiveReceipt({
        title: 'Comprobante de Inscripción a Cursada',
        receiptCode: res.receiptCode,
        timestamp: res.enrolledAt,
        subjectCode: subject.code,
        subjectName: subject.name,
        detailLabel: 'Comisión Asignada',
        detailValue: `${commission.code} · Turno ${commission.shift}`,
        secondaryLabel: 'Horario y Aula',
        secondaryValue: `${commission.schedule} · ${commission.buildingRoom}`,
        actionType: 'Alta',
      });
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al inscribirse a cursada.',
      );
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDropCommission = async (
    enrollment: CourseEnrollment,
    subject: Subject,
    commission: Commission,
  ) => {
    setBusyActionId(commission.id);
    try {
      await dropInscripcion({
        enrollmentId: enrollment.id,
        ofertaId: commission.id,
        currentEnrolledCount: commission.enrolledCount,
      });

      setCourseEnrollments((prev) =>
        prev.filter((e) => e.id !== enrollment.id),
      );
      setCommissions((prev) =>
        prev.map((c) =>
          c.id === commission.id
            ? { ...c, enrolledCount: Math.max(0, c.enrolledCount - 1) }
            : c,
        ),
      );

      setActiveReceipt({
        title: 'Comprobante de Baja de Cursada',
        receiptCode: `BAJA-${enrollment.receiptCode}`,
        timestamp: new Date().toLocaleString('es-AR'),
        subjectCode: subject.code,
        subjectName: subject.name,
        detailLabel: 'Comisión Dada de Baja',
        detailValue: `${commission.code} · Turno ${commission.shift}`,
        secondaryLabel: 'Comprobante Original',
        secondaryValue: enrollment.receiptCode,
        actionType: 'Baja',
      });
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al dar de baja cursada.',
      );
    } finally {
      setBusyActionId(null);
    }
  };

  const handleEnrollExam = async (
    subject: Subject,
    examTable: ExamTable,
    condition: 'Regular' | 'Libre',
  ) => {
    if (!profile) return;
    setBusyActionId(examTable.id);
    try {
      const res = await enrollInOferta({
        usuarioId: profile.id,
        ofertaId: examTable.id,
        subjectCode: subject.code,
        tipo: 'examen_final',
        condicion: condition,
        currentEnrolledCount: examTable.enrolledCount,
      });

      const newEnrollment: ExamEnrollment = {
        id: res.enrollmentId,
        examTableId: examTable.id,
        subjectCode: subject.code,
        condition,
        enrolledAt: res.enrolledAt,
        receiptCode: res.receiptCode,
        status: 'Inscripto',
      };

      setExamEnrollments((prev) => [newEnrollment, ...prev]);
      setExamTables((prev) =>
        prev.map((m) =>
          m.id === examTable.id
            ? { ...m, enrolledCount: m.enrolledCount + 1 }
            : m,
        ),
      );

      setActiveReceipt({
        title: 'Comprobante de Inscripción a Examen Final',
        receiptCode: res.receiptCode,
        timestamp: res.enrolledAt,
        subjectCode: subject.code,
        subjectName: subject.name,
        detailLabel: 'Fecha y Hora de Mesa',
        detailValue: `${formatDateAr(examTable.date)} · ${examTable.time}`,
        secondaryLabel: 'Condición y Aula',
        secondaryValue: `${condition} · ${examTable.room}`,
        actionType: 'Alta',
      });
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al inscribirse a examen.',
      );
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDropExam = async (
    enrollment: ExamEnrollment,
    subject: Subject,
    examTable: ExamTable,
  ) => {
    setBusyActionId(examTable.id);
    try {
      await dropInscripcion({
        enrollmentId: enrollment.id,
        ofertaId: examTable.id,
        currentEnrolledCount: examTable.enrolledCount,
      });

      setExamEnrollments((prev) => prev.filter((e) => e.id !== enrollment.id));
      setExamTables((prev) =>
        prev.map((m) =>
          m.id === examTable.id
            ? { ...m, enrolledCount: Math.max(0, m.enrolledCount - 1) }
            : m,
        ),
      );

      setActiveReceipt({
        title: 'Comprobante de Anulación de Examen',
        receiptCode: `BAJA-${enrollment.receiptCode}`,
        timestamp: new Date().toLocaleString('es-AR'),
        subjectCode: subject.code,
        subjectName: subject.name,
        detailLabel: 'Mesa Anulada',
        detailValue: `${formatDateAr(examTable.date)} · ${examTable.callLabel}`,
        secondaryLabel: 'Comprobante Original',
        secondaryValue: enrollment.receiptCode,
        actionType: 'Baja',
      });
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al anular examen.',
      );
    } finally {
      setBusyActionId(null);
    }
  };

  const handleRequestCertificate = async (
    type: CertificateType,
    recipient: string,
  ): Promise<CertificateRequest> => {
    if (!profile) {
      throw new Error('Sesión no iniciada');
    }
    const created = await createUserCertificate({
      usuarioId: profile.id,
      type,
      recipient,
    });
    setCertificates((prev) => [created, ...prev]);
    return created;
  };

  const handleUpdateActaRow = async (
    actaId: string,
    row: ActaRosterRow,
    patch: Partial<ActaRosterRow>,
  ) => {
    setActas((prev) =>
      prev.map((acta) => {
        if (acta.id !== actaId) return acta;
        return {
          ...acta,
          roster: acta.roster.map((r) =>
            r.inscripcionId === row.inscripcionId ? { ...r, ...patch } : r,
          ),
        };
      }),
    );

    try {
      await updateInscripcionGradeAndState(row.inscripcionId, patch);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al guardar calificación.',
      );
    }
  };

  const handleCloseActa = async (acta: AcademicActa) => {
    if (!profile) return;
    try {
      const actaRecordId = await closeActaInDb({
        acta,
        docenteId: profile.id,
      });
      setActas((prev) =>
        prev.map((a) =>
          a.id === acta.id
            ? { ...a, actaId: actaRecordId, status: 'Cerrada' }
            : a,
        ),
      );
      if (profile.rol === 'admin') {
        const refreshed = await fetchStudentInscripcionesAndHistory(profile.id);
        setRecords(refreshed.records);
        setCourseEnrollments(refreshed.courseEnrollments);
        setExamEnrollments(refreshed.examEnrollments);
      }
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al cerrar el acta.',
      );
    }
  };

  const handleCreateCommission = async (
    comData: Omit<Commission, 'id' | 'enrolledCount'>,
  ) => {
    try {
      const created = await createCommissionInDb({
        ...comData,
        professorId: profile?.rol === 'docente' ? profile.id : null,
      });
      setCommissions((prev) => [created, ...prev]);
      setToastMsg(`Comisión ${created.code} publicada correctamente.`);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al crear comisión.',
      );
    }
  };

  const handleCreateExamTable = async (
    tableData: Omit<ExamTable, 'id' | 'enrolledCount'>,
  ) => {
    try {
      const created = await createExamTableInDb({
        ...tableData,
        professorId: profile?.rol === 'docente' ? profile.id : null,
      });
      setExamTables((prev) => [created, ...prev]);
      setToastMsg('Mesa de examen publicada correctamente.');
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al abrir mesa de examen.',
      );
    }
  };

  if (authChecking) {
    return (
      <IonApp>
        <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50 text-slate-600">
          <IonSpinner name="crescent" color="primary" />
          <p className="text-sm font-medium">Conectando con Nexo Campus...</p>
        </div>
      </IonApp>
    );
  }

  if (!profile) {
    return (
      <IonApp>
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={
                <LoginView onLoginSuccess={applyAuthenticatedProfile} />
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
        <IonToast
          isOpen={Boolean(toastMsg)}
          message={toastMsg ?? ''}
          duration={4000}
          onDidDismiss={() => setToastMsg(null)}
        />
      </IonApp>
    );
  }

  const studentStats = computeAcademicStats(
    subjects,
    records,
    courseEnrollments,
  );
  const defaultRoute =
    profile.rol === 'alumno' ? '/inicio' : '/gestion/actas';

  const shellProps = {
    viewMode,
    profile,
    dataLoading,
    onOpenCredential: () => setCredentialOpen(true),
    onLogout: handleLogout,
  };

  return (
    <IonApp>
      <BrowserRouter>
        <IonSplitPane contentId={MAIN_CONTENT_ID} when="md">
          <Sidebar
            contentId={MAIN_CONTENT_ID}
            viewMode={viewMode}
            onChangeViewMode={(mode) => {
              if (profile.rol === 'admin') setViewMode(mode);
            }}
            profile={profile}
            onLogout={handleLogout}
          />

          <div
            id={MAIN_CONTENT_ID}
            className="ion-page flex-1 flex flex-col min-w-0"
          >
            <Routes>
              <Route
                path="/inicio"
                element={
                  <PageShell {...shellProps}>
                    <DashboardHomeRoute
                      student={profile}
                      subjects={subjects}
                      records={records}
                      commissions={commissions}
                      examTables={examTables}
                      courseEnrollments={courseEnrollments}
                      examEnrollments={examEnrollments}
                    />
                  </PageShell>
                }
              />
              <Route
                path="/cursadas"
                element={
                  <PageShell {...shellProps}>
                    <CursadaEnrollmentView
                      subjects={subjects}
                      commissions={commissions}
                      records={records}
                      courseEnrollments={courseEnrollments}
                      busyActionId={busyActionId}
                      onEnroll={handleEnrollCommission}
                      onDrop={handleDropCommission}
                    />
                  </PageShell>
                }
              />
              <Route
                path="/examenes"
                element={
                  <PageShell {...shellProps}>
                    <FinalExamsView
                      subjects={subjects}
                      examTables={examTables}
                      records={records}
                      courseEnrollments={courseEnrollments}
                      examEnrollments={examEnrollments}
                      busyActionId={busyActionId}
                      onEnrollExam={handleEnrollExam}
                      onDropExam={handleDropExam}
                    />
                  </PageShell>
                }
              />
              <Route
                path="/historia"
                element={
                  <PageShell {...shellProps}>
                    <AcademicHistoryView
                      student={profile}
                      subjects={subjects}
                      records={records}
                      courseEnrollments={courseEnrollments}
                    />
                  </PageShell>
                }
              />
              <Route
                path="/plan"
                element={
                  <PageShell {...shellProps}>
                    <CurriculumPlanView
                      subjects={subjects}
                      records={records}
                      courseEnrollments={courseEnrollments}
                    />
                  </PageShell>
                }
              />
              <Route
                path="/tramites"
                element={
                  <PageShell {...shellProps}>
                    <CertificatesView
                      student={profile}
                      subjects={subjects}
                      records={records}
                      courseEnrollments={courseEnrollments}
                      certificates={certificates}
                      onRequestCertificate={handleRequestCertificate}
                    />
                  </PageShell>
                }
              />

              {profile.rol !== 'alumno' && (
                <>
                  <Route
                    path="/gestion/actas"
                    element={
                      <PageShell {...shellProps}>
                        <ManagementActaView
                          actas={actas}
                          onUpdateRow={handleUpdateActaRow}
                          onCloseActa={handleCloseActa}
                        />
                      </PageShell>
                    }
                  />
                  <Route
                    path="/gestion/oferta"
                    element={
                      <PageShell {...shellProps}>
                        <ManagementOfferView
                          subjects={subjects}
                          commissions={commissions}
                          examTables={examTables}
                          onCreateCommission={handleCreateCommission}
                          onCreateExamTable={handleCreateExamTable}
                        />
                      </PageShell>
                    }
                  />
                </>
              )}

              {profile.rol === 'admin' && (
                <Route
                  path="/gestion/padron"
                  element={
                    <PageShell {...shellProps}>
                      <ManagementStudentsView students={campusStudents} />
                    </PageShell>
                  }
                />
              )}

              <Route path="*" element={<Navigate to={defaultRoute} replace />} />
            </Routes>
          </div>
        </IonSplitPane>
      </BrowserRouter>

      <ReceiptModal
        receipt={activeReceipt}
        student={profile}
        onClose={() => setActiveReceipt(null)}
      />

      <DigitalCredentialModal
        open={credentialOpen}
        student={profile}
        approvedCount={studentStats.approvedCount}
        onClose={() => setCredentialOpen(false)}
      />

      <IonToast
        isOpen={Boolean(toastMsg)}
        message={toastMsg ?? ''}
        duration={4500}
        onDidDismiss={() => setToastMsg(null)}
      />
    </IonApp>
  );
}