import {
  AcademicRecordEntry,
  CourseEnrollment,
  StudentProfile,
  Subject,
  SubjectState,
} from '../types/academic';

export interface MissingRequirement {
  code: string;
  name: string;
  requiredState: 'Regularizada' | 'Aprobada';
  currentState: string;
}

export interface EligibilityCheck {
  eligible: boolean;
  missing: MissingRequirement[];
}

export function isApprovedResult(result: AcademicRecordEntry['result']): boolean {
  return result === 'Aprobada' || result === 'Promoción' || result === 'Equivalencia';
}

export function getSubjectState(
  subjectCode: string,
  records: AcademicRecordEntry[],
  courseEnrollments: CourseEnrollment[],
): SubjectState {
  const subjectRecords = records.filter((r) => r.subjectCode === subjectCode);
  if (subjectRecords.some((r) => isApprovedResult(r.result))) {
    return 'aprobada';
  }
  if (subjectRecords.some((r) => r.result === 'Regularizada')) {
    return 'regular';
  }
  if (courseEnrollments.some((e) => e.subjectCode === subjectCode && e.status === 'Activa')) {
    return 'cursando';
  }
  return 'pendiente';
}

export function getSubjectLatestGrade(
  subjectCode: string,
  records: AcademicRecordEntry[],
): number | null {
  const approved = records.find(
    (r) => r.subjectCode === subjectCode && isApprovedResult(r.result),
  );
  if (approved && approved.grade !== null) return approved.grade;
  const regular = records.find(
    (r) => r.subjectCode === subjectCode && r.result === 'Regularizada',
  );
  return regular?.grade ?? null;
}

export function stateLabel(state: SubjectState): string {
  switch (state) {
    case 'aprobada':
      return 'Aprobada';
    case 'regular':
      return 'Regularizada';
    case 'cursando':
      return 'Cursando';
    case 'pendiente':
      return 'Pendiente';
  }
}

export function checkCursadaEligibility(
  subject: Subject,
  allSubjects: Subject[],
  records: AcademicRecordEntry[],
  courseEnrollments: CourseEnrollment[],
): EligibilityCheck {
  const missing: MissingRequirement[] = [];
  const lookup = new Map(allSubjects.map((s) => [s.code, s.name]));

  for (const reqCode of subject.reqApprovedToEnroll) {
    const state = getSubjectState(reqCode, records, courseEnrollments);
    if (state !== 'aprobada') {
      missing.push({
        code: reqCode,
        name: lookup.get(reqCode) ?? reqCode,
        requiredState: 'Aprobada',
        currentState: stateLabel(state),
      });
    }
  }

  for (const reqCode of subject.reqRegularToEnroll) {
    const state = getSubjectState(reqCode, records, courseEnrollments);
    if (state !== 'aprobada' && state !== 'regular') {
      // Evitar duplicar si ya está en reqApprovedToEnroll
      if (!missing.some((m) => m.code === reqCode)) {
        missing.push({
          code: reqCode,
          name: lookup.get(reqCode) ?? reqCode,
          requiredState: 'Regularizada',
          currentState: stateLabel(state),
        });
      }
    }
  }

  return {
    eligible: missing.length === 0,
    missing,
  };
}

export function checkExamEligibility(
  subject: Subject,
  allSubjects: Subject[],
  records: AcademicRecordEntry[],
  courseEnrollments: CourseEnrollment[],
  condition: 'Regular' | 'Libre',
): { eligible: boolean; reason?: string; missing: MissingRequirement[] } {
  const currentState = getSubjectState(subject.code, records, courseEnrollments);
  if (currentState === 'aprobada') {
    return {
      eligible: false,
      reason: 'Asignatura ya aprobada en Historia Académica',
      missing: [],
    };
  }

  if (condition === 'Regular' && currentState !== 'regular') {
    return {
      eligible: false,
      reason: 'Requiere cursada regularizada vigente para rendir como Regular',
      missing: [],
    };
  }

  const missing: MissingRequirement[] = [];
  const lookup = new Map(allSubjects.map((s) => [s.code, s.name]));

  for (const reqCode of subject.reqApprovedToPassFinal) {
    const state = getSubjectState(reqCode, records, courseEnrollments);
    if (state !== 'aprobada') {
      missing.push({
        code: reqCode,
        name: lookup.get(reqCode) ?? reqCode,
        requiredState: 'Aprobada',
        currentState: stateLabel(state),
      });
    }
  }

  if (missing.length > 0) {
    return {
      eligible: false,
      reason: 'Correlativas previas sin aprobar',
      missing,
    };
  }

  return { eligible: true, missing: [] };
}

export interface AcademicSummaryStats {
  approvedCount: number;
  regularizedCount: number;
  totalSubjects: number;
  progressPercent: number;
  creditsEarned: number;
  totalCredits: number;
  avgWithoutFails: number;
  avgWithFails: number;
  failCount: number;
}

export function computeAcademicStats(
  subjects: Subject[],
  records: AcademicRecordEntry[],
  courseEnrollments: CourseEnrollment[],
): AcademicSummaryStats {
  let approvedCount = 0;
  let regularizedCount = 0;
  let creditsEarned = 0;
  let totalCredits = 0;

  for (const sub of subjects) {
    totalCredits += sub.credits;
    const state = getSubjectState(sub.code, records, courseEnrollments);
    if (state === 'aprobada') {
      approvedCount += 1;
      creditsEarned += sub.credits;
    } else if (state === 'regular') {
      regularizedCount += 1;
    }
  }

  const finalGradesWithoutFails = records
    .filter((r) => isApprovedResult(r.result) && r.grade !== null)
    .map((r) => r.grade as number);

  const finalGradesWithFails = records
    .filter(
      (r) =>
        (isApprovedResult(r.result) || r.result === 'Desaprobada') &&
        r.grade !== null,
    )
    .map((r) => r.grade as number);

  const avgWithoutFails =
    finalGradesWithoutFails.length > 0
      ? finalGradesWithoutFails.reduce((acc, g) => acc + g, 0) /
        finalGradesWithoutFails.length
      : 0;

  const avgWithFails =
    finalGradesWithFails.length > 0
      ? finalGradesWithFails.reduce((acc, g) => acc + g, 0) /
        finalGradesWithFails.length
      : 0;

  const failCount = records.filter((r) => r.result === 'Desaprobada').length;
  const totalSubjects = subjects.length;
  const progressPercent =
    totalSubjects > 0 ? Math.round((approvedCount / totalSubjects) * 100) : 0;

  return {
    approvedCount,
    regularizedCount,
    totalSubjects,
    progressPercent,
    creditsEarned,
    totalCredits,
    avgWithoutFails: Number(avgWithoutFails.toFixed(2)),
    avgWithFails: Number(avgWithFails.toFixed(2)),
    failCount,
  };
}

export function generateVerificationCode(prefix: string): string {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-2026-${num}`;
}

export function formatDateAr(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function exportAcademicHistoryCsv(
  records: AcademicRecordEntry[],
  student: StudentProfile,
): void {
  const headers = [
    'Legajo',
    'Alumno',
    'Código',
    'Asignatura',
    'Fecha',
    'Resultado',
    'Nota',
    'Acta',
    'Libro/Folio',
    'Período',
  ];
  const rows = records.map((r) => [
    student.legajo,
    student.fullName,
    r.subjectCode,
    `"${r.subjectName.replace(/"/g, '""')}"`,
    formatDateAr(r.date),
    r.result,
    r.grade !== null ? String(r.grade) : '-',
    r.actaCode,
    r.bookFolio,
    `"${r.period}"`,
  ]);

  const csvContent =
    '\uFEFF' +
    [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `historia_academica_${student.legajo.replace(/[^0-9]/g, '')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}