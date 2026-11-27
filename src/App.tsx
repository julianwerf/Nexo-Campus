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
import { ManagementCareersView } from './components/ManagementCareersView';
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
  adminCreateUserInDb,
  adminDeleteUserInDb,
  adminUpdateUserInDb,
  checkSupabaseAdminSetupError,
  closeActaInDb,
  createCareerInDb,
  createCommissionInDb,
  createExamTableInDb,
  createSubjectInDb,
  createUserCertificate,
  deleteCareerInDb,
  deleteCommissionInDb,
  deleteExamTableInDb,
  deleteSubjectInDb,
  dropInscripcion,
  enrollInOferta,
  fetchAcademicOffer,
  fetchAllCampusUsers,
  fetchCareers,
  fetchManagementActas,
  fetchStudentInscripcionesAndHistory,
  fetchSubjectsWithCorrelatives,
  fetchUserCertificates,
  fetchUsuarioById,
  generateBaseOfferInDb,
  importOfficialCgePlansInDb,
  reopenActaInDb,
  updateCareerInDb,
  updateInscripcionGradeAndState,
  updateSubjectInDb,
  updateUserApprovalStatusInDb,
} from './services/academicService';
import {
  AcademicActa,
  AcademicRecordEntry,
  AccountApprovalStatus,
  ActaRosterRow,
  AdminCreateUserPayload,
  CampusStudentSummary,
  Career,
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
              <p className="text-sm">Sincronizando información académica...</p>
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

function AdminOfferRedirectButton({
  onSwitchToGestion,
  children,
}: {
  onSwitchToGestion: () => void;
  children: (goToOffer: () => void) => ReactNode;
}) {
  const navigate = useNavigate();
  const goToOffer = () => {
    onSwitchToGestion();
    navigate('/gestion/oferta');
  };
  return <>{children(goToOffer)}</>;
}

export default function App() {
  const [authChecking, setAuthChecking] = useState(true);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>('alumno');

  const [dataLoading, setDataLoading] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [careers, setCareers] = useState<Career[]>([]);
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
  const [campusUsers, setCampusUsers] = useState<CampusStudentSummary[]>([]);
  const [usersAdminError, setUsersAdminError] = useState<string | null>(null);
  const [enrollmentError, setEnrollmentError] = useState<string | null>(null);

  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);
  const [credentialOpen, setCredentialOpen] = useState(false);

  const refreshCampusUsers = useCallback(async () => {
    try {
      const [allUsers, setupError] = await Promise.all([
        fetchAllCampusUsers(),
        checkSupabaseAdminSetupError(),
      ]);
      setCampusUsers(allUsers);
      setUsersAdminError(setupError);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo cargar el padrón de usuarios.';
      setUsersAdminError(msg);
      setToastMsg(msg);
    }
  }, []);

  const loadWorkspaceData = useCallback(async (userProfile: StudentProfile) => {
    setDataLoading(true);
    try {
      const [loadedCareers, loadedSubjects, offer] = await Promise.all([
        fetchCareers(),
        fetchSubjectsWithCorrelatives(),
        fetchAcademicOffer(),
      ]);
      setCareers(loadedCareers);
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
        const [studentData, certs, loadedActas] = await Promise.all([
          fetchStudentInscripcionesAndHistory(userProfile.id),
          fetchUserCertificates(userProfile.id),
          fetchManagementActas(userProfile),
        ]);
        setCourseEnrollments(studentData.courseEnrollments);
        setExamEnrollments(studentData.examEnrollments);
        setRecords(studentData.records);
        setCertificates(certs);
        setActas(loadedActas);
        await refreshCampusUsers();
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Error al sincronizar datos académicos.';
      setToastMsg(message);
    } finally {
      setDataLoading(false);
    }
  }, [refreshCampusUsers]);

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
      const demoUserId = sessionStorage.getItem('nexo_demo_user_id');
      if (demoUserId) {
        void fetchUsuarioById(demoUserId)
          .then((userProfile) => {
            if (userProfile.approvalStatus === 'aprobado') {
              applyAuthenticatedProfile(userProfile);
            } else {
              sessionStorage.removeItem('nexo_demo_user_id');
            }
          })
          .finally(() => {
            setAuthChecking(false);
          });
      } else {
        setAuthChecking(false);
      }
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
          if (userProfile.approvalStatus !== 'aprobado') {
            await client.auth.signOut();
            if (active) {
              setToastMsg(
                'Tu cuenta está pendiente de aprobación por el administrador.',
              );
            }
            return;
          }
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
    sessionStorage.removeItem('nexo_demo_user_id');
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
    setEnrollmentError(null);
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
      const msg =
        err instanceof Error ? err.message : 'Error al inscribirse a cursada.';
      setEnrollmentError(msg);
      setToastMsg(msg);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDropCommission = async (
    enrollment: CourseEnrollment,
    subject: Subject,
    commission: Commission,
  ) => {
    setEnrollmentError(null);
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
      const msg =
        err instanceof Error ? err.message : 'Error al dar de baja cursada.';
      setEnrollmentError(msg);
      setToastMsg(msg);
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
    setEnrollmentError(null);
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
      const msg =
        err instanceof Error ? err.message : 'Error al inscribirse a examen.';
      setEnrollmentError(msg);
      setToastMsg(msg);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDropExam = async (
    enrollment: ExamEnrollment,
    subject: Subject,
    examTable: ExamTable,
  ) => {
    setEnrollmentError(null);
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
      const msg =
        err instanceof Error ? err.message : 'Error al anular examen.';
      setEnrollmentError(msg);
      setToastMsg(msg);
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
        const [refreshed, allUsers] = await Promise.all([
          fetchStudentInscripcionesAndHistory(profile.id),
          fetchAllCampusUsers(),
        ]);
        setRecords(refreshed.records);
        setCourseEnrollments(refreshed.courseEnrollments);
        setExamEnrollments(refreshed.examEnrollments);
        setCampusUsers(allUsers);
      }
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al cerrar el acta.',
      );
    }
  };

  const handleReopenActa = async (acta: AcademicActa) => {
    try {
      await reopenActaInDb(acta);
      setActas((prev) =>
        prev.map((a) => (a.id === acta.id ? { ...a, status: 'Abierta' } : a)),
      );
      setToastMsg(`Acta ${acta.codigoActa} reabierta correctamente.`);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al reabrir el acta.',
      );
    }
  };

  const handleCreateCommission = async (
    comData: Omit<Commission, 'id' | 'enrolledCount'>,
  ) => {
    try {
      const created = await createCommissionInDb({
        ...comData,
        professorId:
          comData.professorId ??
          (profile?.rol === 'docente' ? profile.id : null),
      });
      setCommissions((prev) => [created, ...prev]);
      if (profile) {
        const refreshedActas = await fetchManagementActas(profile);
        setActas(refreshedActas);
      }
      setToastMsg(`Comisión ${created.code} publicada correctamente.`);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al crear comisión.',
      );
    }
  };

  const handleDeleteCommission = async (commissionId: string) => {
    try {
      await deleteCommissionInDb(commissionId);
      setCommissions((prev) => prev.filter((c) => c.id !== commissionId));
      setActas((prev) => prev.filter((a) => a.ofertaId !== commissionId));
      setToastMsg('Comisión eliminada.');
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al eliminar comisión.',
      );
    }
  };

  const handleCreateExamTable = async (
    tableData: Omit<ExamTable, 'id' | 'enrolledCount'>,
  ) => {
    try {
      const created = await createExamTableInDb({
        ...tableData,
        professorId:
          tableData.professorId ??
          (profile?.rol === 'docente' ? profile.id : null),
      });
      setExamTables((prev) => [created, ...prev]);
      if (profile) {
        const refreshedActas = await fetchManagementActas(profile);
        setActas(refreshedActas);
      }
      setToastMsg('Mesa de examen publicada correctamente.');
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al abrir mesa de examen.',
      );
    }
  };

  const handleDeleteExamTable = async (examTableId: string) => {
    try {
      await deleteExamTableInDb(examTableId);
      setExamTables((prev) => prev.filter((t) => t.id !== examTableId));
      setActas((prev) => prev.filter((a) => a.ofertaId !== examTableId));
      setToastMsg('Mesa de examen eliminada.');
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al eliminar mesa.',
      );
    }
  };

  // Admin: Careers & Subjects handlers
  const handleCreateCareer = async (data: Omit<Career, 'id'>) => {
    try {
      const created = await createCareerInDb(data);
      setCareers((prev) => [...prev, created]);
      setToastMsg(`Carrera "${created.name}" agregada.`);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al crear carrera.',
      );
    }
  };

  const handleUpdateCareer = async (career: Career) => {
    try {
      const updated = await updateCareerInDb(career);
      setCareers((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c)),
      );
      setToastMsg(`Carrera "${updated.name}" actualizada.`);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al actualizar carrera.',
      );
    }
  };

  const handleDeleteCareer = async (careerId: string) => {
    try {
      await deleteCareerInDb(careerId);
      setCareers((prev) => prev.filter((c) => c.id !== careerId));
      setToastMsg('Carrera eliminada.');
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al eliminar carrera.',
      );
    }
  };

  const handleCreateSubject = async (subject: Subject) => {
    try {
      const created = await createSubjectInDb(subject);
      setSubjects((prev) => [...prev, created]);
      setToastMsg(`Asignatura ${created.code} · ${created.name} creada.`);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al crear asignatura.',
      );
    }
  };

  const handleUpdateSubject = async (subject: Subject) => {
    try {
      const updated = await updateSubjectInDb(subject);
      setSubjects((prev) =>
        prev.map((s) => (s.code === updated.code ? updated : s)),
      );
      setToastMsg(`Asignatura ${updated.code} actualizada.`);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al actualizar asignatura.',
      );
    }
  };

  const handleDeleteSubject = async (code: string) => {
    try {
      await deleteSubjectInDb(code);
      setSubjects((prev) => prev.filter((s) => s.code !== code));
      setToastMsg(`Asignatura ${code} eliminada.`);
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al eliminar asignatura.',
      );
    }
  };

  const handleImportCgePlans = async () => {
    try {
      const summary = await importOfficialCgePlansInDb();
      const [loadedCareers, loadedSubjects, offer] = await Promise.all([
        fetchCareers(),
        fetchSubjectsWithCorrelatives(),
        fetchAcademicOffer(),
      ]);
      setCareers(loadedCareers);
      setSubjects(loadedSubjects);
      setCommissions(offer.commissions);
      setExamTables(offer.examTables);
      if (profile) {
        const refreshedActas = await fetchManagementActas(profile);
        setActas(refreshedActas);
      }
      setToastMsg(
        `Planes CGE sincronizados: ${summary.careersCount} carreras, ${summary.subjectsCount} materias y ${summary.correlativesCount} correlatividades.`,
      );
    } catch (err) {
      setToastMsg(
        err instanceof Error
          ? err.message
          : 'Error al cargar los planes oficiales CGE.',
      );
    }
  };

  const handleGenerateBaseOffer = async (careerFilter?: string) => {
    try {
      const res = await generateBaseOfferInDb(subjects, careerFilter);
      const offer = await fetchAcademicOffer();
      setCommissions(offer.commissions);
      setExamTables(offer.examTables);
      if (profile) {
        const refreshedActas = await fetchManagementActas(profile);
        setActas(refreshedActas);
      }
      if (res.commissionsCreated === 0 && res.examTablesCreated === 0) {
        setToastMsg('Todas las asignaturas ya tenían comisiones y mesas publicadas.');
      } else {
        setToastMsg(
          `Oferta publicada: ${res.commissionsCreated} comisiones y ${res.examTablesCreated} mesas de examen creadas.`,
        );
      }
    } catch (err) {
      setToastMsg(
        err instanceof Error
          ? err.message
          : 'Error al publicar la oferta académica base.',
      );
    }
  };

  // Admin: Users & Approvals handlers
  const handleUpdateApprovalStatus = async (
    user: CampusStudentSummary,
    status: AccountApprovalStatus,
  ) => {
    try {
      await updateUserApprovalStatusInDb(
        user.id,
        status,
        user.rol,
        user.legajo,
      );
      setUsersAdminError(null);
      const refreshed = await fetchAllCampusUsers();
      setCampusUsers(refreshed);
      setToastMsg(
        status === 'aprobado'
          ? `Acceso aprobado para ${user.fullName}.`
          : `Acceso marcado como rechazado/suspendido para ${user.fullName}.`,
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Error al actualizar estado de usuario.';
      setUsersAdminError(msg);
      setToastMsg(msg);
    }
  };

  const handleAdminCreateUser = async (payload: AdminCreateUserPayload) => {
    try {
      const created = await adminCreateUserInDb(payload);
      setUsersAdminError(null);
      setCampusUsers((prev) => [created, ...prev]);
      setToastMsg(
        `Usuario ${created.fullName} (${created.rol}) creado y aprobado.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al crear usuario.';
      setUsersAdminError(msg);
      setToastMsg(msg);
    }
  };

  const handleAdminUpdateUser = async (
    userId: string,
    patch: Partial<CampusStudentSummary>,
  ) => {
    try {
      await adminUpdateUserInDb(userId, patch);
      setUsersAdminError(null);
      const refreshed = await fetchAllCampusUsers();
      setCampusUsers(refreshed);
      setToastMsg('Datos de usuario actualizados.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Error al actualizar usuario.';
      setUsersAdminError(msg);
      setToastMsg(msg);
    }
  };

  const handleAdminDeleteUser = async (userId: string) => {
    try {
      await adminDeleteUserInDb(userId);
      setUsersAdminError(null);
      setCampusUsers((prev) => prev.filter((u) => u.id !== userId));
      setToastMsg('Usuario eliminado del padrón.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Error al eliminar usuario.';
      setUsersAdminError(msg);
      setToastMsg(msg);
    }
  };

  const handleAdminEnrollStudent = async (params: {
    student: CampusStudentSummary;
    ofertaId: string;
    subjectCode: string;
    tipo: 'cursada' | 'examen_final';
  }) => {
    try {
      const currentEnrolledCount =
        params.tipo === 'cursada'
          ? commissions.find((c) => c.id === params.ofertaId)?.enrolledCount ?? 0
          : examTables.find((t) => t.id === params.ofertaId)?.enrolledCount ?? 0;

      await enrollInOferta({
        usuarioId: params.student.id,
        ofertaId: params.ofertaId,
        subjectCode: params.subjectCode,
        tipo: params.tipo,
        condicion: params.tipo === 'cursada' ? 'Cursando' : 'Regular',
        currentEnrolledCount,
      });
      if (profile) {
        const [offer, refreshedActas] = await Promise.all([
          fetchAcademicOffer(),
          fetchManagementActas(profile),
        ]);
        setCommissions(offer.commissions);
        setExamTables(offer.examTables);
        setActas(refreshedActas);
      }
      setToastMsg(
        `${params.student.fullName} inscripto en ${params.subjectCode}.`,
      );
    } catch (err) {
      setToastMsg(
        err instanceof Error ? err.message : 'Error al inscribir alumno.',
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

  const normalizedProfileCareer = profile.career.trim().toLowerCase();
  const matchedCareerSubjects = subjects.filter(
    (s) => (s.career ?? '').trim().toLowerCase() === normalizedProfileCareer,
  );
  const careerByPlan = careers.find(
    (c) =>
      profile.planCode &&
      c.planCode.trim().toLowerCase() === profile.planCode.trim().toLowerCase(),
  );
  const matchedByPlanSubjects =
    matchedCareerSubjects.length === 0 && careerByPlan
      ? subjects.filter(
          (s) =>
            (s.career ?? '').trim().toLowerCase() ===
            careerByPlan.name.trim().toLowerCase(),
        )
      : [];
  const careerScopedSubjects =
    matchedCareerSubjects.length > 0
      ? matchedCareerSubjects
      : matchedByPlanSubjects.length > 0
      ? matchedByPlanSubjects
      : subjects;
  const studentOfferSubjects =
    profile.rol === 'alumno' ? careerScopedSubjects : subjects;

  const studentStats = computeAcademicStats(
    careerScopedSubjects,
    records,
    courseEnrollments,
  );
  const pendingApprovalsCount = campusUsers.filter(
    (u) => u.approvalStatus === 'pendiente',
  ).length;
  const approvedTeachers = campusUsers.filter(
    (u) => u.rol === 'docente' && u.approvalStatus === 'aprobado',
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
            pendingApprovalsCount={pendingApprovalsCount}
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
                      subjects={careerScopedSubjects}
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
                    <AdminOfferRedirectButton
                      onSwitchToGestion={() => {
                        if (profile.rol === 'admin') setViewMode('gestion');
                      }}
                    >
                      {(goToOffer) => (
                        <CursadaEnrollmentView
                          subjects={studentOfferSubjects}
                          commissions={commissions}
                          records={records}
                          courseEnrollments={courseEnrollments}
                          studentCareer={profile.career}
                          enrollmentError={enrollmentError}
                          isAdminView={profile.rol === 'admin'}
                          onGoToOfferManagement={goToOffer}
                          busyActionId={busyActionId}
                          onEnroll={handleEnrollCommission}
                          onDrop={handleDropCommission}
                        />
                      )}
                    </AdminOfferRedirectButton>
                  </PageShell>
                }
              />
              <Route
                path="/examenes"
                element={
                  <PageShell {...shellProps}>
                    <AdminOfferRedirectButton
                      onSwitchToGestion={() => {
                        if (profile.rol === 'admin') setViewMode('gestion');
                      }}
                    >
                      {(goToOffer) => (
                        <FinalExamsView
                          subjects={studentOfferSubjects}
                          examTables={examTables}
                          records={records}
                          courseEnrollments={courseEnrollments}
                          examEnrollments={examEnrollments}
                          studentCareer={profile.career}
                          enrollmentError={enrollmentError}
                          isAdminView={profile.rol === 'admin'}
                          onGoToOfferManagement={goToOffer}
                          busyActionId={busyActionId}
                          onEnrollExam={handleEnrollExam}
                          onDropExam={handleDropExam}
                        />
                      )}
                    </AdminOfferRedirectButton>
                  </PageShell>
                }
              />
              <Route
                path="/historia"
                element={
                  <PageShell {...shellProps}>
                    <AcademicHistoryView
                      student={profile}
                      subjects={careerScopedSubjects}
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
                      careers={careers}
                      defaultCareer={profile.career}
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
                      subjects={careerScopedSubjects}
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
                          isAdmin={profile.rol === 'admin'}
                          onUpdateRow={handleUpdateActaRow}
                          onCloseActa={handleCloseActa}
                          onReopenActa={handleReopenActa}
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
                          teachers={approvedTeachers}
                          isAdmin={profile.rol === 'admin'}
                          onCreateCommission={handleCreateCommission}
                          onCreateExamTable={handleCreateExamTable}
                          onDeleteCommission={handleDeleteCommission}
                          onDeleteExamTable={handleDeleteExamTable}
                          onGenerateBaseOffer={handleGenerateBaseOffer}
                        />
                      </PageShell>
                    }
                  />
                </>
              )}

              {profile.rol === 'admin' && (
                <>
                  <Route
                    path="/gestion/carreras"
                    element={
                      <PageShell {...shellProps}>
                        <ManagementCareersView
                          careers={careers}
                          subjects={subjects}
                          onCreateCareer={handleCreateCareer}
                          onUpdateCareer={handleUpdateCareer}
                          onDeleteCareer={handleDeleteCareer}
                          onCreateSubject={handleCreateSubject}
                          onUpdateSubject={handleUpdateSubject}
                          onDeleteSubject={handleDeleteSubject}
                          onImportCgePlans={handleImportCgePlans}
                        />
                      </PageShell>
                    }
                  />
                  <Route
                    path="/gestion/padron"
                    element={
                      <PageShell {...shellProps}>
                        <ManagementStudentsView
                          users={campusUsers}
                          currentUserId={profile.id}
                          usersError={usersAdminError}
                          careers={careers}
                          commissions={commissions}
                          examTables={examTables}
                          subjects={subjects}
                          onRefreshUsers={refreshCampusUsers}
                          onUpdateApprovalStatus={handleUpdateApprovalStatus}
                          onCreateUser={handleAdminCreateUser}
                          onUpdateUser={handleAdminUpdateUser}
                          onDeleteUser={handleAdminDeleteUser}
                          onAdminEnrollStudent={handleAdminEnrollStudent}
                        />
                      </PageShell>
                    }
                  />
                </>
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