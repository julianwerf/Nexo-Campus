export type UserRole = 'alumno' | 'docente' | 'admin';

export type AccountApprovalStatus = 'pendiente' | 'aprobado' | 'rechazado';

export type WorkspaceViewMode = 'alumno' | 'gestion';

export type StudentSection =
  | 'inicio'
  | 'cursadas'
  | 'examenes'
  | 'historia'
  | 'plan'
  | 'tramites';

export type GestionSection = 'actas' | 'oferta' | 'padron' | 'carreras';

export type SubjectState =
  | 'aprobada'
  | 'regular'
  | 'cursando'
  | 'pendiente';

export type TermType = '1° Cuatrimestre' | '2° Cuatrimestre' | 'Anual';

export interface Career {
  id: string;
  code: string;
  name: string;
  faculty: string;
  planCode: string;
  durationYears: number;
  campus: string;
}

export interface Subject {
  code: string;
  name: string;
  career?: string;
  year: number;
  term: TermType;
  weeklyHours: number;
  credits: number;
  isElective?: boolean;
  reqRegularToEnroll: string[];
  reqApprovedToEnroll: string[];
  reqApprovedToPassFinal: string[];
}

export interface Commission {
  id: string;
  subjectCode: string;
  career?: string;
  code: string;
  shift: 'Mañana' | 'Tarde' | 'Noche';
  schedule: string;
  professorId?: string | null;
  professor: string;
  buildingRoom: string;
  maxCapacity: number;
  enrolledCount: number;
  period: string;
}

export interface ExamTable {
  id: string;
  subjectCode: string;
  career?: string;
  turnName: string;
  callLabel: string;
  date: string;
  time: string;
  professorId?: string | null;
  tribunal: string;
  room: string;
  allowedConditions: ('Regular' | 'Libre')[];
  maxCapacity: number;
  enrolledCount: number;
}

export type RecordResultType =
  | 'Aprobada'
  | 'Promoción'
  | 'Regularizada'
  | 'Desaprobada'
  | 'Equivalencia';

export interface AcademicRecordEntry {
  id: string;
  subjectCode: string;
  subjectName: string;
  date: string;
  result: RecordResultType;
  grade: number | null;
  actaCode: string;
  bookFolio: string;
  period: string;
}

export interface CourseEnrollment {
  id: string;
  subjectCode: string;
  commissionId: string;
  enrolledAt: string;
  receiptCode: string;
  status: 'Activa' | 'Dada de baja';
}

export interface ExamEnrollment {
  id: string;
  examTableId: string;
  subjectCode: string;
  condition: 'Regular' | 'Libre';
  enrolledAt: string;
  receiptCode: string;
  status: 'Inscripto' | 'Dada de baja';
}

export type CertificateType =
  | 'Constancia de Alumno Regular'
  | 'Certificado Analítico Parcial'
  | 'Constancia de Examen Final'
  | 'Certificado de Porcentaje de Carrera';

export interface CertificateRequest {
  id: string;
  type: CertificateType;
  requestedAt: string;
  verificationCode: string;
  folio: string;
  recipient: string;
  status: 'Emitido';
}

export interface StudentProfile {
  id: string;
  rol: UserRole;
  approvalStatus: AccountApprovalStatus;
  legajo: string;
  fullName: string;
  dni: string;
  email: string;
  phone: string;
  career: string;
  faculty: string;
  planCode: string;
  cohort: number;
  campus: string;
  regularityStatus: string;
  avatarUrl: string;
  createdAt?: string;
}

export interface RegistrationPayload {
  email: string;
  password: string;
  fullName: string;
  dni: string;
  phone?: string;
  rol: 'alumno' | 'docente';
  career: string;
  campus?: string;
}

export interface AdminCreateUserPayload {
  email: string;
  password?: string;
  fullName: string;
  dni: string;
  phone?: string;
  legajo?: string;
  rol: UserRole;
  career: string;
  faculty?: string;
  planCode?: string;
  cohort?: number;
  campus?: string;
  regularityStatus?: string;
  approvalStatus?: AccountApprovalStatus;
}

export type InscripcionGradingState =
  | 'Activa'
  | 'Inscripto'
  | 'Cursando'
  | 'Promoción'
  | 'Regularizada'
  | 'Aprobada'
  | 'Desaprobada'
  | 'Libre'
  | 'Ausente';

export interface ActaRosterRow {
  inscripcionId: string;
  usuarioId: string;
  studentLegajo: string;
  studentName: string;
  dni: string;
  receiptCode: string;
  condition: InscripcionGradingState;
  grade: number | null;
}

export interface AcademicActa {
  id: string;
  actaId?: string;
  codigoActa: string;
  type: 'Cursada' | 'Examen Final';
  ofertaId: string;
  subjectCode: string;
  subjectName: string;
  career?: string;
  commissionOrTurn: string;
  professor: string;
  date: string;
  status: 'Abierta' | 'Cerrada';
  roster: ActaRosterRow[];
}

export interface ReceiptData {
  title: string;
  receiptCode: string;
  timestamp: string;
  subjectCode: string;
  subjectName: string;
  detailLabel: string;
  detailValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  actionType: 'Alta' | 'Baja';
}

export interface CampusStudentSummary {
  id: string;
  legajo: string;
  fullName: string;
  dni: string;
  email: string;
  phone: string;
  rol: UserRole;
  approvalStatus: AccountApprovalStatus;
  career: string;
  cohort: number;
  campus: string;
  regularity: string;
  approvedCount: number;
  average: number;
  createdAt?: string;
}