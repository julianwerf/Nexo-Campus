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
  RegistrationPayload,
  StudentProfile,
  Subject,
} from '../types/academic';
import { generateVerificationCode, isApprovedResult } from '../utils/correlatives';
import { CGE_CAREER_SPECS, CGE_SUBJECTS } from './cgePlansData';

export const DEMO_SEAL_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="12" fill="#075985"/><path d="M32 10L12 19v13c0 12.6 8.5 23.8 20 27 11.5-3.2 20-14.4 20-27V19L32 10z" fill="#e0f2fe" stroke="#ffffff" stroke-width="2"/><path d="M22 28l10-5 10 5-10 5-10-5zm2 6.5v6.5c0 2.5 3.6 4.5 8 4.5s8-2 8-4.5v-6.5l-8 4-8-4z" fill="#075985"/></svg>`,
  );

export const DEMO_STUDENT_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="12" fill="#e0f2fe"/><circle cx="32" cy="24" r="11" fill="#0369a1"/><path d="M14 54c0-9.9 8.1-18 18-18s18 8.1 18 18" fill="#075985"/></svg>`,
  );

export const DEMO_FACULTY_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="12" fill="#e2e8f0"/><circle cx="32" cy="24" r="11" fill="#334155"/><path d="M14 54c0-9.9 8.1-18 18-18s18 8.1 18 18" fill="#1e293b"/></svg>`,
  );

interface StoredMockUser extends StudentProfile {
  password?: string;
}

interface MockStoreState {
  users: StoredMockUser[];
  careers: Career[];
  subjects: Subject[];
  commissions: Commission[];
  examTables: ExamTable[];
  recordsByUser: Record<string, AcademicRecordEntry[]>;
  courseEnrollmentsByUser: Record<string, CourseEnrollment[]>;
  examEnrollmentsByUser: Record<string, ExamEnrollment[]>;
  certificatesByUser: Record<string, CertificateRequest[]>;
  actas: AcademicActa[];
}

const STORAGE_KEY = 'nexo_campus_demo_store_v2';

export const DEMO_USERS: StudentProfile[] = [
  {
    id: 'demo-alumno-1',
    rol: 'alumno',
    approvalStatus: 'aprobado',
    legajo: 'ISI-2024-0418',
    fullName: 'Lucía Fernández',
    dni: '43.812.904',
    email: 'alumno@campus.edu.ar',
    phone: '+54 11 5542-8190',
    career: 'Ingeniería en Sistemas de Información',
    faculty: 'Facultad de Ingeniería y Ciencias Exactas',
    planCode: 'Plan 2023 · Res. CS 412/22',
    cohort: 2024,
    campus: 'Campus Central',
    regularityStatus: 'Regular Activo',
    avatarUrl: DEMO_STUDENT_AVATAR_SVG,
    createdAt: '2024-03-01T10:00:00.000Z',
  },
  {
    id: 'demo-docente-1',
    rol: 'docente',
    approvalStatus: 'aprobado',
    legajo: 'DOC-1094',
    fullName: 'Ing. Martín Echeverría',
    dni: '29.440.118',
    email: 'docente@campus.edu.ar',
    phone: '+54 11 4902-3310',
    career: 'Ingeniería en Sistemas de Información',
    faculty: 'Facultad de Ingeniería y Ciencias Exactas',
    planCode: 'Cuerpo Docente Titular',
    cohort: 2018,
    campus: 'Campus Central',
    regularityStatus: 'Docente Activo',
    avatarUrl: DEMO_FACULTY_AVATAR_SVG,
    createdAt: '2018-03-01T10:00:00.000Z',
  },
  {
    id: 'demo-admin-1',
    rol: 'admin',
    approvalStatus: 'aprobado',
    legajo: 'ADM-0012',
    fullName: 'Lic. Valeria Quiroga',
    dni: '31.205.774',
    email: 'admin@campus.edu.ar',
    phone: '+54 11 4300-1100',
    career: 'Ingeniería en Sistemas de Información',
    faculty: 'Facultad de Ingeniería y Ciencias Exactas',
    planCode: 'Dirección de Alumnos y Bedelía',
    cohort: 2019,
    campus: 'Campus Central',
    regularityStatus: 'Administrador General',
    avatarUrl: DEMO_FACULTY_AVATAR_SVG,
    createdAt: '2019-03-01T10:00:00.000Z',
  },
];

function createInitialState(): MockStoreState {
  return {
    users: [
      ...DEMO_USERS,
      {
        id: 'demo-alumno-2',
        rol: 'alumno',
        approvalStatus: 'aprobado',
        legajo: 'ISI-2024-0502',
        fullName: 'Tomás Villalba',
        dni: '44.120.331',
        email: 'tomas.villalba@campus.edu.ar',
        phone: '+54 11 5511-2204',
        career: 'Ingeniería en Sistemas de Información',
        faculty: 'Facultad de Ingeniería y Ciencias Exactas',
        planCode: 'Plan 2023 · Res. CS 412/22',
        cohort: 2024,
        campus: 'Campus Central',
        regularityStatus: 'Regular Activo',
        avatarUrl: DEMO_STUDENT_AVATAR_SVG,
        createdAt: '2024-03-05T10:00:00.000Z',
      },
      {
        id: 'demo-alumno-3',
        rol: 'alumno',
        approvalStatus: 'aprobado',
        legajo: 'ISI-2023-0189',
        fullName: 'Camila Pereyra',
        dni: '42.908.112',
        email: 'camila.pereyra@campus.edu.ar',
        phone: '+54 11 5590-8831',
        career: 'Ingeniería en Sistemas de Información',
        faculty: 'Facultad de Ingeniería y Ciencias Exactas',
        planCode: 'Plan 2023 · Res. CS 412/22',
        cohort: 2023,
        campus: 'Campus Central',
        regularityStatus: 'Regular Activo',
        avatarUrl: DEMO_STUDENT_AVATAR_SVG,
        createdAt: '2023-03-01T10:00:00.000Z',
      },
      {
        id: 'demo-pendiente-1',
        rol: 'alumno',
        approvalStatus: 'pendiente',
        legajo: 'PEND-2026',
        fullName: 'Mateo Álvarez',
        dni: '45.219.883',
        email: 'mateo.alvarez@campus.edu.ar',
        phone: '+54 11 6123-4490',
        career: 'Ingeniería en Sistemas de Información',
        faculty: 'Facultad de Ingeniería y Ciencias Exactas',
        planCode: 'Plan 2023 · Res. CS 412/22',
        cohort: 2026,
        campus: 'Campus Central',
        regularityStatus: 'Pendiente de Aprobación',
        avatarUrl: DEMO_STUDENT_AVATAR_SVG,
        createdAt: '2026-11-25T15:30:00.000Z',
      },
      {
        id: 'demo-pendiente-2',
        rol: 'docente',
        approvalStatus: 'pendiente',
        legajo: 'PEND-DOC-2026',
        fullName: 'Dra. Sofía Mendizábal',
        dni: '33.774.210',
        email: 'sofia.mendizabal@campus.edu.ar',
        phone: '+54 11 4820-9012',
        career: 'Tecnicatura Superior en Mantenimiento Industrial',
        faculty: 'Facultad de Ingeniería y Ciencias Exactas',
        planCode: 'Cuerpo Docente',
        cohort: 2026,
        campus: 'Sede Norte',
        regularityStatus: 'Pendiente de Aprobación',
        avatarUrl: DEMO_FACULTY_AVATAR_SVG,
        createdAt: '2026-11-26T09:15:00.000Z',
      },
    ],
    careers: [
      {
        id: 'car-isi',
        code: 'ISI-2023',
        name: 'Ingeniería en Sistemas de Información',
        faculty: 'Facultad de Ingeniería y Ciencias Exactas',
        planCode: 'Plan 2023 · Res. CS 412/22',
        durationYears: 5,
        campus: 'Campus Central',
      },
      ...CGE_CAREER_SPECS.map((c) => ({
        ...c,
        id: `car-${c.code.toLowerCase()}`,
      })),
    ],
    subjects: [
      {
        code: 'MAT-101',
        name: 'Análisis Matemático I',
        career: 'Ingeniería en Sistemas de Información',
        year: 1,
        term: 'Anual',
        weeklyHours: 6,
        credits: 8,
        isElective: false,
        reqRegularToEnroll: [],
        reqApprovedToEnroll: [],
        reqApprovedToPassFinal: [],
      },
      {
        code: 'ALG-102',
        name: 'Álgebra y Geometría Analítica',
        career: 'Ingeniería en Sistemas de Información',
        year: 1,
        term: 'Anual',
        weeklyHours: 5,
        credits: 8,
        isElective: false,
        reqRegularToEnroll: [],
        reqApprovedToEnroll: [],
        reqApprovedToPassFinal: [],
      },
      {
        code: 'PRG-103',
        name: 'Algoritmos y Estructuras de Datos',
        career: 'Ingeniería en Sistemas de Información',
        year: 1,
        term: 'Anual',
        weeklyHours: 6,
        credits: 10,
        isElective: false,
        reqRegularToEnroll: [],
        reqApprovedToEnroll: [],
        reqApprovedToPassFinal: [],
      },
      {
        code: 'ARQ-104',
        name: 'Arquitectura de Computadoras',
        career: 'Ingeniería en Sistemas de Información',
        year: 1,
        term: '2° Cuatrimestre',
        weeklyHours: 4,
        credits: 6,
        isElective: false,
        reqRegularToEnroll: [],
        reqApprovedToEnroll: [],
        reqApprovedToPassFinal: [],
      },
      {
        code: 'MAT-201',
        name: 'Análisis Matemático II',
        career: 'Ingeniería en Sistemas de Información',
        year: 2,
        term: 'Anual',
        weeklyHours: 5,
        credits: 8,
        isElective: false,
        reqRegularToEnroll: ['MAT-101', 'ALG-102'],
        reqApprovedToEnroll: [],
        reqApprovedToPassFinal: ['MAT-101', 'ALG-102'],
      },
      {
        code: 'SIS-202',
        name: 'Sistemas Operativos',
        career: 'Ingeniería en Sistemas de Información',
        year: 2,
        term: '1° Cuatrimestre',
        weeklyHours: 5,
        credits: 6,
        isElective: false,
        reqRegularToEnroll: ['ARQ-104'],
        reqApprovedToEnroll: ['PRG-103'],
        reqApprovedToPassFinal: ['ARQ-104', 'PRG-103'],
      },
      {
        code: 'PRG-203',
        name: 'Paradigmas de Programación',
        career: 'Ingeniería en Sistemas de Información',
        year: 2,
        term: '2° Cuatrimestre',
        weeklyHours: 5,
        credits: 6,
        isElective: false,
        reqRegularToEnroll: ['PRG-103'],
        reqApprovedToEnroll: [],
        reqApprovedToPassFinal: ['PRG-103'],
      },
      {
        code: 'BDD-204',
        name: 'Gestión de Datos y Bases Relacionales',
        career: 'Ingeniería en Sistemas de Información',
        year: 2,
        term: '2° Cuatrimestre',
        weeklyHours: 4,
        credits: 6,
        isElective: false,
        reqRegularToEnroll: ['PRG-103', 'ALG-102'],
        reqApprovedToEnroll: [],
        reqApprovedToPassFinal: ['PRG-103'],
      },
      {
        code: 'ING-301',
        name: 'Ingeniería de Software',
        career: 'Ingeniería en Sistemas de Información',
        year: 3,
        term: '1° Cuatrimestre',
        weeklyHours: 6,
        credits: 8,
        isElective: false,
        reqRegularToEnroll: ['PRG-203', 'BDD-204'],
        reqApprovedToEnroll: ['PRG-103'],
        reqApprovedToPassFinal: ['PRG-203', 'BDD-204'],
      },
      {
        code: 'RED-302',
        name: 'Redes de Información',
        career: 'Ingeniería en Sistemas de Información',
        year: 3,
        term: '2° Cuatrimestre',
        weeklyHours: 5,
        credits: 6,
        isElective: false,
        reqRegularToEnroll: ['SIS-202'],
        reqApprovedToEnroll: ['ARQ-104'],
        reqApprovedToPassFinal: ['SIS-202'],
      },
      {
        code: 'IA-305',
        name: 'Introducción a la Ciencia de Datos (Optativa)',
        career: 'Ingeniería en Sistemas de Información',
        year: 3,
        term: '2° Cuatrimestre',
        weeklyHours: 4,
        credits: 4,
        isElective: true,
        reqRegularToEnroll: ['MAT-201', 'BDD-204'],
        reqApprovedToEnroll: ['MAT-101'],
        reqApprovedToPassFinal: ['MAT-201'],
      },
      ...CGE_SUBJECTS,
    ],
    commissions: [
      {
        id: 'com-mat201-m1',
        subjectCode: 'MAT-201',
        career: 'Ingeniería en Sistemas de Información',
        code: 'K2011',
        shift: 'Mañana',
        schedule: 'Lun y Jue 08:30–11:00',
        professorId: 'demo-docente-1',
        professor: 'Dra. Clara Benítez',
        buildingRoom: 'Pabellón Central · Aula 104',
        maxCapacity: 40,
        enrolledCount: 28,
        period: '2° Cuatrimestre 2026',
      },
      {
        id: 'com-prg203-n1',
        subjectCode: 'PRG-203',
        career: 'Ingeniería en Sistemas de Información',
        code: 'K2032',
        shift: 'Noche',
        schedule: 'Mar y Vie 18:30–21:00',
        professorId: 'demo-docente-1',
        professor: 'Ing. Martín Echeverría',
        buildingRoom: 'Anexo Laboratorio · Lab 3',
        maxCapacity: 35,
        enrolledCount: 24,
        period: '2° Cuatrimestre 2026',
      },
      {
        id: 'com-bdd204-t1',
        subjectCode: 'BDD-204',
        career: 'Ingeniería en Sistemas de Información',
        code: 'K2041',
        shift: 'Tarde',
        schedule: 'Mié 14:00–18:00',
        professorId: 'demo-docente-1',
        professor: 'Ing. Martín Echeverría',
        buildingRoom: 'Anexo Laboratorio · Lab 1',
        maxCapacity: 38,
        enrolledCount: 31,
        period: '2° Cuatrimestre 2026',
      },
      {
        id: 'com-ing301-n1',
        subjectCode: 'ING-301',
        career: 'Ingeniería en Sistemas de Información',
        code: 'K3011',
        shift: 'Noche',
        schedule: 'Lun y Mié 19:00–22:00',
        professorId: 'demo-docente-1',
        professor: 'Lic. Diego Salvatierra',
        buildingRoom: 'Pabellón Central · Aula 302',
        maxCapacity: 30,
        enrolledCount: 19,
        period: '2° Cuatrimestre 2026',
      },
      {
        id: 'com-red302-n1',
        subjectCode: 'RED-302',
        career: 'Ingeniería en Sistemas de Información',
        code: 'K3021',
        shift: 'Noche',
        schedule: 'Jue 18:30–22:00',
        professorId: 'demo-docente-1',
        professor: 'Ing. Sofía Castellanos',
        buildingRoom: 'Pabellón Central · Lab Redes',
        maxCapacity: 30,
        enrolledCount: 16,
        period: '2° Cuatrimestre 2026',
      },
    ],
    examTables: [
      {
        id: 'exa-sis202-1',
        subjectCode: 'SIS-202',
        career: 'Ingeniería en Sistemas de Información',
        turnName: 'Turno Noviembre / Diciembre 2026',
        callLabel: '1° Llamado',
        date: '2026-12-04',
        time: '18:00 hs',
        professorId: 'demo-docente-1',
        tribunal: 'Ing. Martín Echeverría · Dr. H. Ferreyra',
        room: 'Pabellón Central · Aula 204',
        allowedConditions: ['Regular', 'Libre'],
        maxCapacity: 40,
        enrolledCount: 12,
      },
      {
        id: 'exa-mat201-1',
        subjectCode: 'MAT-201',
        career: 'Ingeniería en Sistemas de Información',
        turnName: 'Turno Noviembre / Diciembre 2026',
        callLabel: '1° Llamado',
        date: '2026-12-10',
        time: '09:00 hs',
        professorId: 'demo-docente-1',
        tribunal: 'Dra. Clara Benítez · Mg. L. Roldán',
        room: 'Pabellón Central · Aula 108',
        allowedConditions: ['Regular', 'Libre'],
        maxCapacity: 45,
        enrolledCount: 15,
      },
      {
        id: 'exa-prg203-1',
        subjectCode: 'PRG-203',
        career: 'Ingeniería en Sistemas de Información',
        turnName: 'Turno Noviembre / Diciembre 2026',
        callLabel: '2° Llamado',
        date: '2026-12-16',
        time: '18:30 hs',
        professorId: 'demo-docente-1',
        tribunal: 'Ing. Martín Echeverría · Ing. A. Paz',
        room: 'Anexo Laboratorio · Aula 12',
        allowedConditions: ['Regular', 'Libre'],
        maxCapacity: 35,
        enrolledCount: 9,
      },
    ],
    recordsByUser: {
      'demo-alumno-1': [
        {
          id: 'rec-1',
          subjectCode: 'MAT-101',
          subjectName: 'Análisis Matemático I',
          date: '2024-12-12',
          result: 'Aprobada',
          grade: 8,
          actaCode: 'ACT-E-2024-081',
          bookFolio: 'L14 / F042',
          period: 'Ciclo 2024',
        },
        {
          id: 'rec-2',
          subjectCode: 'ALG-102',
          subjectName: 'Álgebra y Geometría Analítica',
          date: '2024-12-18',
          result: 'Promoción',
          grade: 9,
          actaCode: 'ACT-C-2024-112',
          bookFolio: 'L14 / F089',
          period: 'Ciclo 2024',
        },
        {
          id: 'rec-3',
          subjectCode: 'PRG-103',
          subjectName: 'Algoritmos y Estructuras de Datos',
          date: '2025-02-20',
          result: 'Aprobada',
          grade: 9,
          actaCode: 'ACT-E-2025-019',
          bookFolio: 'L15 / F011',
          period: 'Ciclo 2025',
        },
        {
          id: 'rec-4',
          subjectCode: 'ARQ-104',
          subjectName: 'Arquitectura de Computadoras',
          date: '2025-07-14',
          result: 'Aprobada',
          grade: 7,
          actaCode: 'ACT-E-2025-064',
          bookFolio: 'L15 / F103',
          period: 'Ciclo 2025',
        },
        {
          id: 'rec-5',
          subjectCode: 'SIS-202',
          subjectName: 'Sistemas Operativos',
          date: '2026-07-08',
          result: 'Regularizada',
          grade: null,
          actaCode: 'ACT-C-2026-031',
          bookFolio: 'L16 / F024',
          period: '1° Cuatrimestre 2026',
        },
      ],
    },
    courseEnrollmentsByUser: {
      'demo-alumno-1': [
        {
          id: 'enr-c-1',
          subjectCode: 'PRG-203',
          commissionId: 'com-prg203-n1',
          enrolledAt: '05/08/2026 14:20',
          receiptCode: 'GUAR-2026-41820',
          status: 'Activa',
        },
        {
          id: 'enr-c-2',
          subjectCode: 'BDD-204',
          commissionId: 'com-bdd204-t1',
          enrolledAt: '05/08/2026 14:25',
          receiptCode: 'GUAR-2026-41895',
          status: 'Activa',
        },
      ],
    },
    examEnrollmentsByUser: {
      'demo-alumno-1': [
        {
          id: 'enr-e-1',
          examTableId: 'exa-sis202-1',
          subjectCode: 'SIS-202',
          condition: 'Regular',
          enrolledAt: '18/11/2026 10:12',
          receiptCode: 'EXA-2026-77301',
          status: 'Inscripto',
        },
      ],
    },
    certificatesByUser: {
      'demo-alumno-1': [
        {
          id: 'cert-1',
          type: 'Constancia de Alumno Regular',
          requestedAt: '12/09/2026 11:05',
          verificationCode: 'NC-AR-4821-739B',
          folio: 'Folio Digital 005124/26',
          recipient: 'Obra Social OSDE',
          status: 'Emitido',
        },
      ],
    },
    actas: [
      {
        id: 'ACT-C-K2032',
        actaId: 'acta-db-1',
        codigoActa: 'ACT-C-K2032',
        type: 'Cursada',
        ofertaId: 'com-prg203-n1',
        subjectCode: 'PRG-203',
        subjectName: 'Paradigmas de Programación',
        career: 'Ingeniería en Sistemas de Información',
        commissionOrTurn: 'K2032 · 2° Cuatrimestre 2026',
        professor: 'Ing. Martín Echeverría',
        date: '2026-11-26',
        status: 'Abierta',
        roster: [
          {
            inscripcionId: 'enr-c-1',
            usuarioId: 'demo-alumno-1',
            studentLegajo: 'ISI-2024-0418',
            studentName: 'Lucía Fernández',
            dni: '43.812.904',
            receiptCode: 'GUAR-2026-41820',
            condition: 'Cursando',
            grade: null,
          },
          {
            inscripcionId: 'ins-demo-2',
            usuarioId: 'demo-alumno-2',
            studentLegajo: 'ISI-2024-0502',
            studentName: 'Tomás Villalba',
            dni: '44.120.331',
            receiptCode: 'GUAR-2026-41910',
            condition: 'Regularizada',
            grade: 7,
          },
          {
            inscripcionId: 'ins-demo-3',
            usuarioId: 'demo-alumno-3',
            studentLegajo: 'ISI-2023-0189',
            studentName: 'Camila Pereyra',
            dni: '42.908.112',
            receiptCode: 'GUAR-2026-41988',
            condition: 'Promoción',
            grade: 9,
          },
        ],
      },
      {
        id: 'ACT-E-SIS202',
        actaId: 'acta-db-2',
        codigoActa: 'ACT-E-SIS202',
        type: 'Examen Final',
        ofertaId: 'exa-sis202-1',
        subjectCode: 'SIS-202',
        subjectName: 'Sistemas Operativos',
        career: 'Ingeniería en Sistemas de Información',
        commissionOrTurn: '1° Llamado · Turno Noviembre / Diciembre 2026',
        professor: 'Ing. Martín Echeverría · Dr. H. Ferreyra',
        date: '2026-12-04',
        status: 'Abierta',
        roster: [
          {
            inscripcionId: 'enr-e-1',
            usuarioId: 'demo-alumno-1',
            studentLegajo: 'ISI-2024-0418',
            studentName: 'Lucía Fernández',
            dni: '43.812.904',
            receiptCode: 'EXA-2026-77301',
            condition: 'Inscripto',
            grade: null,
          },
        ],
      },
    ],
  };
}

function buildMissingBaseOffer(
  subjects: Subject[],
  commissions: Commission[],
  examTables: ExamTable[],
  careerFilter?: string,
): {
  commissions: Commission[];
  examTables: ExamTable[];
  addedCommissions: number;
  addedExamTables: number;
} {
  const existingCommissionSubjects = new Set(commissions.map((c) => c.subjectCode));
  const existingExamSubjects = new Set(examTables.map((t) => t.subjectCode));
  const nextCommissions = [...commissions];
  const nextExamTables = [...examTables];
  let addedCommissions = 0;
  let addedExamTables = 0;

  subjects.forEach((sub, idx) => {
    if (careerFilter && careerFilter !== 'TODAS' && sub.career !== careerFilter) {
      return;
    }

    if (!existingCommissionSubjects.has(sub.code)) {
      const shift: Commission['shift'] =
        sub.year === 1 ? 'Mañana' : sub.year === 2 ? 'Tarde' : 'Noche';
      const schedule =
        shift === 'Mañana'
          ? 'Lun y Mié 08:30–11:30'
          : shift === 'Tarde'
          ? 'Mar y Jue 14:00–17:00'
          : 'Vie 18:30–21:30';
      nextCommissions.push({
        id: `com-${sub.code.toLowerCase()}`,
        subjectCode: sub.code,
        career: sub.career ?? 'Ingeniería en Sistemas de Información',
        code: `COM-${sub.code}`,
        shift,
        schedule,
        professorId: 'demo-docente-1',
        professor: 'Cuerpo Docente Titular',
        buildingRoom: `Sede Central · Aula ${100 + sub.year}`,
        maxCapacity: 40,
        enrolledCount: 0,
        period: 'Ciclo Lectivo 2026',
      });
      existingCommissionSubjects.add(sub.code);
      addedCommissions += 1;
    }

    if (!existingExamSubjects.has(sub.code)) {
      const day = String(10 + (idx % 12)).padStart(2, '0');
      nextExamTables.push({
        id: `exa-${sub.code.toLowerCase()}`,
        subjectCode: sub.code,
        career: sub.career ?? 'Ingeniería en Sistemas de Información',
        turnName: 'Turno Noviembre / Diciembre 2026',
        callLabel: '1° Llamado',
        date: `2026-12-${day}`,
        time: sub.year <= 2 ? '14:00 hs' : '18:00 hs',
        professorId: 'demo-docente-1',
        tribunal: 'Tribunal Evaluador Titular',
        room: `Sede Central · Aula ${200 + sub.year}`,
        allowedConditions: ['Regular', 'Libre'],
        maxCapacity: 45,
        enrolledCount: 0,
      });
      existingExamSubjects.add(sub.code);
      addedExamTables += 1;
    }
  });

  return {
    commissions: nextCommissions,
    examTables: nextExamTables,
    addedCommissions,
    addedExamTables,
  };
}

let memoryStore: MockStoreState | null = null;

function mergeCgePlansIntoState(state: MockStoreState): {
  state: MockStoreState;
  changed: boolean;
} {
  let changed = false;
  const nextCareers = [...state.careers];
  for (const spec of CGE_CAREER_SPECS) {
    const idx = nextCareers.findIndex(
      (c) =>
        c.code.toUpperCase() === spec.code.toUpperCase() ||
        c.name.toLowerCase() === spec.name.toLowerCase(),
    );
    if (idx === -1) {
      nextCareers.push({
        ...spec,
        id: `car-${spec.code.toLowerCase()}`,
      });
      changed = true;
    } else if (
      nextCareers[idx].planCode !== spec.planCode ||
      nextCareers[idx].faculty !== spec.faculty
    ) {
      nextCareers[idx] = { ...nextCareers[idx], ...spec };
      changed = true;
    }
  }

  let nextSubjects = state.subjects.filter((s) => s.code !== 'MNT-101');
  if (nextSubjects.length !== state.subjects.length) {
    changed = true;
  }
  const byCode = new Map(nextSubjects.map((s) => [s.code, s]));
  for (const sub of CGE_SUBJECTS) {
    if (!byCode.has(sub.code)) {
      byCode.set(sub.code, sub);
      changed = true;
    }
  }
  nextSubjects = Array.from(byCode.values());

  const offerSync = buildMissingBaseOffer(
    nextSubjects,
    state.commissions ?? [],
    state.examTables ?? [],
  );
  if (offerSync.addedCommissions > 0 || offerSync.addedExamTables > 0) {
    changed = true;
  }

  if (!changed) return { state, changed: false };
  return {
    state: {
      ...state,
      careers: nextCareers,
      subjects: nextSubjects,
      commissions: offerSync.commissions,
      examTables: offerSync.examTables,
    },
    changed: true,
  };
}

function getStore(): MockStoreState {
  if (memoryStore) return memoryStore;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MockStoreState;
      const merged = mergeCgePlansIntoState(parsed);
      memoryStore = merged.state;
      if (merged.changed) {
        saveStore(memoryStore);
      }
      return memoryStore;
    }
  } catch {
    // Ignore storage read errors
  }
  const base = createInitialState();
  const offerSync = buildMissingBaseOffer(
    base.subjects,
    base.commissions,
    base.examTables,
  );
  memoryStore = {
    ...base,
    commissions: offerSync.commissions,
    examTables: offerSync.examTables,
  };
  saveStore(memoryStore);
  return memoryStore;
}

function saveStore(state: MockStoreState): void {
  memoryStore = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function formatNowAr(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

function generateLegajo(rol: 'alumno' | 'docente' | 'admin'): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  if (rol === 'docente') return `DOC-${num}`;
  if (rol === 'admin') return `ADM-${num}`;
  return `ALU-2026-${num}`;
}

function toPublicProfile(user: StoredMockUser): StudentProfile {
  const { password: _pw, ...profile } = user;
  return profile;
}

export function mockFetchUsuario(emailOrId: string): StudentProfile {
  const store = getStore();
  const lower = emailOrId.trim().toLowerCase();
  const found = store.users.find(
    (u) => u.id === emailOrId || u.email.toLowerCase() === lower,
  );
  if (found) return toPublicProfile(found);

  if (lower.includes('docente') || lower.includes('prof')) {
    return toPublicProfile(store.users[1]);
  }
  if (lower.includes('admin') || lower.includes('bedel')) {
    return toPublicProfile(store.users[2]);
  }
  return toPublicProfile(store.users[0]);
}

export function mockAuthenticateUser(
  email: string,
  password: string,
): StudentProfile {
  const store = getStore();
  const lower = email.trim().toLowerCase();
  const found = store.users.find((u) => u.email.toLowerCase() === lower);

  if (!found) {
    throw new Error(
      'No existe una cuenta registrada con ese correo. Podés crear una nueva solicitud en "Crear cuenta".',
    );
  }

  if (found.password && found.password !== password) {
    throw new Error('Credenciales inválidas. Verificá tu correo y contraseña.');
  }

  if (found.approvalStatus === 'pendiente') {
    throw new Error(
      'Tu cuenta está pendiente de aprobación por un administrador. Cuando sea aceptada podrás ingresar.',
    );
  }

  if (found.approvalStatus === 'rechazado') {
    throw new Error(
      'Tu solicitud de registro fue rechazada o deshabilitada por Administración.',
    );
  }

  return toPublicProfile(found);
}

export function mockRegisterUser(payload: RegistrationPayload): StudentProfile {
  const store = getStore();
  const lower = payload.email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === lower)) {
    throw new Error('Ya existe un usuario registrado con ese correo.');
  }

  const matchedCareer = store.careers.find((c) => c.name === payload.career);
  const newUser: StoredMockUser = {
    id: `usr-${Date.now()}`,
    rol: payload.rol,
    approvalStatus: 'pendiente',
    legajo: `PEND-${Math.floor(1000 + Math.random() * 8999)}`,
    fullName: payload.fullName.trim(),
    dni: payload.dni.trim(),
    email: lower,
    phone: payload.phone?.trim() || '—',
    career: payload.career || matchedCareer?.name || 'Ingeniería en Sistemas de Información',
    faculty:
      matchedCareer?.faculty ?? 'Facultad de Ingeniería y Ciencias Exactas',
    planCode:
      payload.rol === 'docente'
        ? 'Cuerpo Docente'
        : matchedCareer?.planCode ?? 'Plan 2023',
    cohort: new Date().getFullYear(),
    campus: payload.campus?.trim() || matchedCareer?.campus || 'Campus Central',
    regularityStatus: 'Pendiente de Aprobación',
    avatarUrl:
      payload.rol === 'alumno'
        ? DEMO_STUDENT_AVATAR_SVG
        : DEMO_FACULTY_AVATAR_SVG,
    createdAt: new Date().toISOString(),
    password: payload.password,
  };

  store.users.unshift(newUser);
  saveStore(store);
  return toPublicProfile(newUser);
}

export function mockFetchCareers(): Career[] {
  return [...getStore().careers];
}

export function mockCreateCareer(data: Omit<Career, 'id'>): Career {
  const store = getStore();
  if (
    store.careers.some(
      (c) =>
        c.code.toLowerCase() === data.code.trim().toLowerCase() ||
        c.name.toLowerCase() === data.name.trim().toLowerCase(),
    )
  ) {
    throw new Error('Ya existe una carrera con ese código o nombre.');
  }
  const created: Career = {
    ...data,
    id: `car-${Date.now()}`,
    code: data.code.trim().toUpperCase(),
    name: data.name.trim(),
  };
  store.careers = [...store.careers, created];
  saveStore(store);
  return created;
}

export function mockUpdateCareer(career: Career): Career {
  const store = getStore();
  store.careers = store.careers.map((c) => (c.id === career.id ? career : c));
  saveStore(store);
  return career;
}

export function mockDeleteCareer(careerId: string): void {
  const store = getStore();
  store.careers = store.careers.filter((c) => c.id !== careerId);
  saveStore(store);
}

export function mockFetchSubjects(): Subject[] {
  return [...getStore().subjects];
}

export function mockCreateSubject(subject: Subject): Subject {
  const store = getStore();
  const code = subject.code.trim().toUpperCase();
  if (store.subjects.some((s) => s.code.toLowerCase() === code.toLowerCase())) {
    throw new Error(`Ya existe una asignatura con el código ${code}.`);
  }
  const created: Subject = {
    ...subject,
    code,
    name: subject.name.trim(),
  };
  store.subjects = [...store.subjects, created];
  saveStore(store);
  return created;
}

export function mockUpdateSubject(subject: Subject): Subject {
  const store = getStore();
  store.subjects = store.subjects.map((s) =>
    s.code === subject.code ? subject : s,
  );
  saveStore(store);
  return subject;
}

export function mockDeleteSubject(code: string): void {
  const store = getStore();
  store.subjects = store.subjects.filter((s) => s.code !== code);
  saveStore(store);
}

export function mockImportOfficialCgePlans(): {
  careersCount: number;
  subjectsCount: number;
  correlativesCount: number;
} {
  const store = getStore();
  const nextCareers = [...store.careers];
  for (const spec of CGE_CAREER_SPECS) {
    const idx = nextCareers.findIndex(
      (c) =>
        c.code.toUpperCase() === spec.code.toUpperCase() ||
        c.name.toLowerCase() === spec.name.toLowerCase(),
    );
    if (idx === -1) {
      nextCareers.push({ ...spec, id: `car-${spec.code.toLowerCase()}` });
    } else {
      nextCareers[idx] = { ...nextCareers[idx], ...spec };
    }
  }
  store.careers = nextCareers;

  const byCode = new Map(
    store.subjects.filter((s) => s.code !== 'MNT-101').map((s) => [s.code, s]),
  );
  for (const sub of CGE_SUBJECTS) {
    byCode.set(sub.code, sub);
  }
  store.subjects = Array.from(byCode.values());
  saveStore(store);

  const correlativesCount = CGE_SUBJECTS.reduce(
    (sum, s) =>
      sum +
      s.reqRegularToEnroll.length +
      s.reqApprovedToEnroll.length +
      s.reqApprovedToPassFinal.length,
    0,
  );
  return {
    careersCount: CGE_CAREER_SPECS.length,
    subjectsCount: CGE_SUBJECTS.length,
    correlativesCount,
  };
}

export function mockGenerateBaseOffer(careerFilter?: string): {
  commissionsCreated: number;
  examTablesCreated: number;
} {
  const store = getStore();
  const sync = buildMissingBaseOffer(
    store.subjects,
    store.commissions,
    store.examTables,
    careerFilter,
  );
  store.commissions = sync.commissions;
  store.examTables = sync.examTables;
  saveStore(store);
  return {
    commissionsCreated: sync.addedCommissions,
    examTablesCreated: sync.addedExamTables,
  };
}

export function mockFetchOffer(): {
  commissions: Commission[];
  examTables: ExamTable[];
} {
  const store = getStore();
  return {
    commissions: [...store.commissions],
    examTables: [...store.examTables],
  };
}

export function mockFetchStudentData(usuarioId: string): {
  courseEnrollments: CourseEnrollment[];
  examEnrollments: ExamEnrollment[];
  records: AcademicRecordEntry[];
} {
  const store = getStore();
  return {
    courseEnrollments: [...(store.courseEnrollmentsByUser[usuarioId] ?? [])],
    examEnrollments: [...(store.examEnrollmentsByUser[usuarioId] ?? [])],
    records: [...(store.recordsByUser[usuarioId] ?? [])],
  };
}

export function mockEnrollInOferta(params: {
  usuarioId: string;
  ofertaId: string;
  subjectCode: string;
  tipo: 'cursada' | 'examen_final';
  condicion: 'Cursando' | 'Regular' | 'Libre';
}): { receiptCode: string; enrollmentId: string; enrolledAt: string } {
  const store = getStore();
  const receiptCode = generateVerificationCode(
    params.tipo === 'cursada' ? 'GUAR' : 'EXA',
  );
  const enrollmentId = `enr-${Date.now()}`;
  const enrolledAt = formatNowAr();

  if (params.tipo === 'cursada') {
    const list = store.courseEnrollmentsByUser[params.usuarioId] ?? [];
    store.courseEnrollmentsByUser[params.usuarioId] = [
      {
        id: enrollmentId,
        subjectCode: params.subjectCode,
        commissionId: params.ofertaId,
        enrolledAt,
        receiptCode,
        status: 'Activa',
      },
      ...list,
    ];
    store.commissions = store.commissions.map((c) =>
      c.id === params.ofertaId
        ? { ...c, enrolledCount: c.enrolledCount + 1 }
        : c,
    );
  } else {
    const list = store.examEnrollmentsByUser[params.usuarioId] ?? [];
    store.examEnrollmentsByUser[params.usuarioId] = [
      {
        id: enrollmentId,
        examTableId: params.ofertaId,
        subjectCode: params.subjectCode,
        condition: params.condicion === 'Libre' ? 'Libre' : 'Regular',
        enrolledAt,
        receiptCode,
        status: 'Inscripto',
      },
      ...list,
    ];
    store.examTables = store.examTables.map((t) =>
      t.id === params.ofertaId
        ? { ...t, enrolledCount: t.enrolledCount + 1 }
        : t,
    );
  }

  const usr = store.users.find((u) => u.id === params.usuarioId);
  if (usr) {
    const acta = store.actas.find((a) => a.ofertaId === params.ofertaId);
    if (acta && !acta.roster.some((r) => r.usuarioId === usr.id)) {
      acta.roster.push({
        inscripcionId: enrollmentId,
        usuarioId: usr.id,
        studentLegajo: usr.legajo,
        studentName: usr.fullName,
        dni: usr.dni,
        receiptCode,
        condition: params.tipo === 'cursada' ? 'Cursando' : 'Inscripto',
        grade: null,
      });
    }
  }

  saveStore(store);
  return { receiptCode, enrollmentId, enrolledAt };
}

export function mockDropInscripcion(params: {
  enrollmentId: string;
  ofertaId: string;
}): void {
  const store = getStore();
  for (const uid of Object.keys(store.courseEnrollmentsByUser)) {
    store.courseEnrollmentsByUser[uid] = store.courseEnrollmentsByUser[
      uid
    ].filter((e) => e.id !== params.enrollmentId);
  }
  for (const uid of Object.keys(store.examEnrollmentsByUser)) {
    store.examEnrollmentsByUser[uid] = store.examEnrollmentsByUser[uid].filter(
      (e) => e.id !== params.enrollmentId,
    );
  }
  store.commissions = store.commissions.map((c) =>
    c.id === params.ofertaId
      ? { ...c, enrolledCount: Math.max(0, c.enrolledCount - 1) }
      : c,
  );
  store.examTables = store.examTables.map((t) =>
    t.id === params.ofertaId
      ? { ...t, enrolledCount: Math.max(0, t.enrolledCount - 1) }
      : t,
  );
  store.actas = store.actas.map((a) => ({
    ...a,
    roster: a.roster.filter((r) => r.inscripcionId !== params.enrollmentId),
  }));
  saveStore(store);
}

export function mockFetchActas(): AcademicActa[] {
  const store = getStore();
  return store.actas.map((a) => ({
    ...a,
    roster: a.roster.map((r) => ({ ...r })),
  }));
}

export function mockUpdateActaRow(
  inscripcionId: string,
  patch: Partial<ActaRosterRow>,
): void {
  const store = getStore();
  store.actas = store.actas.map((acta) => ({
    ...acta,
    roster: acta.roster.map((row) =>
      row.inscripcionId === inscripcionId ? { ...row, ...patch } : row,
    ),
  }));
  saveStore(store);
}

export function mockCloseActa(acta: AcademicActa): string {
  const store = getStore();
  const actaRecordId = acta.actaId ?? `acta-${Date.now()}`;
  store.actas = store.actas.map((a) =>
    a.id === acta.id ? { ...a, actaId: actaRecordId, status: 'Cerrada' } : a,
  );

  for (const row of acta.roster) {
    if (
      row.condition === 'Aprobada' ||
      row.condition === 'Promoción' ||
      row.condition === 'Regularizada' ||
      row.condition === 'Desaprobada'
    ) {
      const existing = store.recordsByUser[row.usuarioId] ?? [];
      store.recordsByUser[row.usuarioId] = [
        {
          id: `rec-${Date.now()}-${row.inscripcionId}`,
          subjectCode: acta.subjectCode,
          subjectName: acta.subjectName,
          date: acta.date,
          result: row.condition,
          grade: row.grade,
          actaCode: acta.codigoActa,
          bookFolio: `L17 / F${Math.floor(100 + Math.random() * 199)}`,
          period: acta.commissionOrTurn,
        },
        ...existing,
      ];
    }
  }

  saveStore(store);
  return actaRecordId;
}

export function mockReopenActa(acta: AcademicActa): void {
  const store = getStore();
  store.actas = store.actas.map((a) =>
    a.id === acta.id ? { ...a, status: 'Abierta' } : a,
  );
  saveStore(store);
}

export function mockCreateCommission(
  comData: Omit<Commission, 'id' | 'enrolledCount'>,
): Commission {
  const store = getStore();
  const created: Commission = {
    ...comData,
    id: `com-${Date.now()}`,
    enrolledCount: 0,
  };
  store.commissions = [created, ...store.commissions];
  const sub = store.subjects.find((s) => s.code === created.subjectCode);
  store.actas = [
    {
      id: `ACT-C-${created.code}`,
      codigoActa: `ACT-C-${created.code}`,
      type: 'Cursada',
      ofertaId: created.id,
      subjectCode: created.subjectCode,
      subjectName: sub?.name ?? created.subjectCode,
      career: created.career ?? sub?.career,
      commissionOrTurn: `${created.code} · ${created.period}`,
      professor: created.professor,
      date: new Date().toISOString().slice(0, 10),
      status: 'Abierta',
      roster: [],
    },
    ...store.actas,
  ];
  saveStore(store);
  return created;
}

export function mockDeleteCommission(commissionId: string): void {
  const store = getStore();
  store.commissions = store.commissions.filter((c) => c.id !== commissionId);
  store.actas = store.actas.filter((a) => a.ofertaId !== commissionId);
  saveStore(store);
}

export function mockCreateExamTable(
  tableData: Omit<ExamTable, 'id' | 'enrolledCount'>,
): ExamTable {
  const store = getStore();
  const created: ExamTable = {
    ...tableData,
    id: `exa-${Date.now()}`,
    enrolledCount: 0,
  };
  store.examTables = [created, ...store.examTables];
  const sub = store.subjects.find((s) => s.code === created.subjectCode);
  store.actas = [
    {
      id: `ACT-E-${created.subjectCode}-${Date.now()}`,
      codigoActa: `ACT-E-${created.subjectCode}`,
      type: 'Examen Final',
      ofertaId: created.id,
      subjectCode: created.subjectCode,
      subjectName: sub?.name ?? created.subjectCode,
      career: created.career ?? sub?.career,
      commissionOrTurn: `${created.callLabel} · ${created.turnName}`,
      professor: created.tribunal,
      date: created.date,
      status: 'Abierta',
      roster: [],
    },
    ...store.actas,
  ];
  saveStore(store);
  return created;
}

export function mockDeleteExamTable(examTableId: string): void {
  const store = getStore();
  store.examTables = store.examTables.filter((t) => t.id !== examTableId);
  store.actas = store.actas.filter((a) => a.ofertaId !== examTableId);
  saveStore(store);
}

export function mockFetchAllUsers(): CampusStudentSummary[] {
  const store = getStore();
  return store.users.map((u) => {
    const recs = store.recordsByUser[u.id] ?? [];
    const grades = recs
      .filter((r) => isApprovedResult(r.result) && r.grade !== null)
      .map((r) => r.grade as number);
    const avg =
      grades.length > 0
        ? Number((grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2))
        : 0;
    return {
      id: u.id,
      legajo: u.legajo,
      fullName: u.fullName,
      dni: u.dni,
      email: u.email,
      phone: u.phone,
      rol: u.rol,
      approvalStatus: u.approvalStatus,
      career: u.career,
      cohort: u.cohort,
      campus: u.campus,
      regularity: u.regularityStatus,
      approvedCount: grades.length,
      average: avg,
      createdAt: u.createdAt,
    };
  });
}

export function mockUpdateUserApprovalStatus(
  userId: string,
  status: AccountApprovalStatus,
): void {
  const store = getStore();
  store.users = store.users.map((u) => {
    if (u.id !== userId) return u;
    const needsLegajo =
      status === 'aprobado' && (!u.legajo || u.legajo.startsWith('PEND'));
    const nextLegajo = needsLegajo ? generateLegajo(u.rol) : u.legajo;
    const nextRegularity =
      status === 'aprobado'
        ? u.rol === 'docente'
          ? 'Docente Activo'
          : u.rol === 'admin'
          ? 'Administrador General'
          : 'Regular Activo'
        : status === 'rechazado'
        ? 'Acceso Rechazado'
        : 'Pendiente de Aprobación';

    return {
      ...u,
      approvalStatus: status,
      legajo: nextLegajo,
      regularityStatus: nextRegularity,
    };
  });
  saveStore(store);
}

export function mockAdminCreateUser(
  payload: AdminCreateUserPayload,
): CampusStudentSummary {
  const store = getStore();
  const lower = payload.email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === lower)) {
    throw new Error('Ya existe un usuario registrado con ese correo.');
  }

  const matchedCareer = store.careers.find((c) => c.name === payload.career);
  const legajo = payload.legajo?.trim() || generateLegajo(payload.rol);

  const created: StoredMockUser = {
    id: `usr-${Date.now()}`,
    rol: payload.rol,
    approvalStatus: payload.approvalStatus ?? 'aprobado',
    legajo,
    fullName: payload.fullName.trim(),
    dni: payload.dni.trim(),
    email: lower,
    phone: payload.phone?.trim() || '—',
    career: payload.career || matchedCareer?.name || 'Ingeniería en Sistemas de Información',
    faculty:
      payload.faculty?.trim() ||
      matchedCareer?.faculty ||
      'Facultad de Ingeniería y Ciencias Exactas',
    planCode:
      payload.planCode?.trim() ||
      (payload.rol === 'docente'
        ? 'Cuerpo Docente Titular'
        : payload.rol === 'admin'
        ? 'Dirección de Alumnos y Bedelía'
        : matchedCareer?.planCode ?? 'Plan 2023'),
    cohort: payload.cohort ?? new Date().getFullYear(),
    campus: payload.campus?.trim() || matchedCareer?.campus || 'Campus Central',
    regularityStatus:
      payload.regularityStatus?.trim() ||
      (payload.rol === 'docente'
        ? 'Docente Activo'
        : payload.rol === 'admin'
        ? 'Administrador General'
        : 'Regular Activo'),
    avatarUrl:
      payload.rol === 'alumno'
        ? DEMO_STUDENT_AVATAR_SVG
        : DEMO_FACULTY_AVATAR_SVG,
    createdAt: new Date().toISOString(),
    password: payload.password || 'campus123',
  };

  store.users.unshift(created);
  saveStore(store);

  return {
    id: created.id,
    legajo: created.legajo,
    fullName: created.fullName,
    dni: created.dni,
    email: created.email,
    phone: created.phone,
    rol: created.rol,
    approvalStatus: created.approvalStatus,
    career: created.career,
    cohort: created.cohort,
    campus: created.campus,
    regularity: created.regularityStatus,
    approvedCount: 0,
    average: 0,
    createdAt: created.createdAt,
  };
}

export function mockAdminUpdateUser(
  userId: string,
  patch: Partial<CampusStudentSummary>,
): void {
  const store = getStore();
  store.users = store.users.map((u) => {
    if (u.id !== userId) return u;
    return {
      ...u,
      fullName: patch.fullName ?? u.fullName,
      dni: patch.dni ?? u.dni,
      email: patch.email ?? u.email,
      phone: patch.phone ?? u.phone,
      legajo: patch.legajo ?? u.legajo,
      rol: patch.rol ?? u.rol,
      approvalStatus: patch.approvalStatus ?? u.approvalStatus,
      career: patch.career ?? u.career,
      cohort: patch.cohort ?? u.cohort,
      campus: patch.campus ?? u.campus,
      regularityStatus: patch.regularity ?? u.regularityStatus,
    };
  });
  saveStore(store);
}

export function mockAdminDeleteUser(userId: string): void {
  const store = getStore();
  store.users = store.users.filter((u) => u.id !== userId);
  saveStore(store);
}

export function mockFetchCertificates(usuarioId: string): CertificateRequest[] {
  return [...(getStore().certificatesByUser[usuarioId] ?? [])];
}

export function mockCreateCertificate(params: {
  usuarioId: string;
  type: CertificateType;
  recipient: string;
}): CertificateRequest {
  const store = getStore();
  const randomFolio = Math.floor(4900 + Math.random() * 5000);
  const shortType = params.type.includes('Regular')
    ? 'AR'
    : params.type.includes('Analítico')
    ? 'AP'
    : params.type.includes('Examen')
    ? 'EX'
    : 'PC';
  const created: CertificateRequest = {
    id: `cert-${Date.now()}`,
    type: params.type,
    requestedAt: formatNowAr(),
    verificationCode: `NC-${shortType}-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(100 + Math.random() * 899)}B`,
    folio: `Folio Digital 00${randomFolio}/26`,
    recipient: params.recipient,
    status: 'Emitido',
  };
  const existing = store.certificatesByUser[params.usuarioId] ?? [];
  store.certificatesByUser[params.usuarioId] = [created, ...existing];
  saveStore(store);
  return created;
}
