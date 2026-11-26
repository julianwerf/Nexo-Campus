import { getSupabaseClient } from '../lib/supabase';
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
  InscripcionGradingState,
  RecordResultType,
  StudentProfile,
  Subject,
  TermType,
  UserRole,
} from '../types/academic';
import { generateVerificationCode, isApprovedResult } from '../utils/correlatives';

export const INSTITUTION_NAME = 'Nexo Campus · Universidad Nacional';
export const FACULTY_NAME = 'Facultad de Ingeniería y Ciencias Exactas';
export const UNIVERSITY_SEAL_URL =
  '/src/assets/images/university_institutional_seal_1795700120723.jpg';
export const DEFAULT_STUDENT_AVATAR_URL =
  '/src/assets/images/avatar_student_profile_1795700121120.jpg';
export const DEFAULT_FACULTY_AVATAR_URL =
  '/src/assets/images/avatar_faculty_director_1795700121532.jpg';

const DEFAULT_CAREER = 'Tecnicatura Superior en Mantenimiento Industrial';

interface UsuarioRow {
  id: string;
  email: string;
  nombre_completo: string;
  dni: string | null;
  legajo: string | null;
  rol: UserRole;
  carrera: string | null;
  facultad: string | null;
  plan_codigo: string | null;
  cohorte: number | null;
  sede: string | null;
  telefono: string | null;
  regularidad: string | null;
  avatar_url: string | null;
}

interface MateriaRow {
  codigo: string;
  nombre: string;
  carrera?: string | null;
  anio: number;
  regimen: TermType;
  horas_semanales: number;
  creditos: number;
  es_optativa: boolean | null;
}

interface CorrelativaRow {
  materia_codigo: string;
  correlativa_codigo: string;
  tipo_requisito: 'regular_cursar' | 'aprobada_cursar' | 'aprobada_final';
}

interface OfertaRow {
  id: string;
  tipo: 'cursada' | 'examen_final';
  materia_codigo: string;
  carrera?: string | null;
  codigo_comision_o_llamado: string;
  turno: string | null;
  horario_o_hora: string;
  fecha_examen: string | null;
  docente_id: string | null;
  docente_o_tribunal: string;
  aula: string;
  cupo_maximo: number;
  cupo_ocupado: number;
  periodo: string;
  condiciones_permitidas: string[] | null;
  materias?:
    | { nombre: string; carrera?: string | null }
    | { nombre: string; carrera?: string | null }[]
    | null;
}

interface InscripcionRow {
  id: string;
  usuario_id: string;
  oferta_id: string;
  materia_codigo: string;
  acta_id?: string | null;
  tipo: 'cursada' | 'examen_final';
  condicion: 'Cursando' | 'Regular' | 'Libre';
  codigo_comprobante: string;
  estado: string;
  nota: number | null;
  libro_folio?: string | null;
  fecha_inscripcion: string;
  materias?: { nombre: string } | { nombre: string }[] | null;
  usuarios?:
    | { nombre_completo: string; legajo: string | null; dni: string | null }
    | { nombre_completo: string; legajo: string | null; dni: string | null }[]
    | null;
  oferta_academica?:
    | {
        codigo_comision_o_llamado: string;
        docente_o_tribunal: string;
        periodo: string;
      }
    | {
        codigo_comision_o_llamado: string;
        docente_o_tribunal: string;
        periodo: string;
      }[]
    | null;
  actas?:
    | {
        id: string;
        codigo_acta: string;
        libro_folio: string | null;
        fecha: string;
        estado: 'Abierta' | 'Cerrada';
      }
    | {
        id: string;
        codigo_acta: string;
        libro_folio: string | null;
        fecha: string;
        estado: 'Abierta' | 'Cerrada';
      }[]
    | null;
}

interface ActaTableRow {
  id: string;
  codigo_acta: string;
  tipo: 'Cursada' | 'Examen Final';
  oferta_id: string;
  materia_codigo: string;
  docente_id: string | null;
  periodo: string;
  fecha: string;
  libro_folio: string | null;
  estado: 'Abierta' | 'Cerrada';
  materias?: { nombre: string } | { nombre: string }[] | null;
  oferta_academica?:
    | {
        codigo_comision_o_llamado: string;
        docente_o_tribunal: string;
        periodo: string;
      }
    | {
        codigo_comision_o_llamado: string;
        docente_o_tribunal: string;
        periodo: string;
      }[]
    | null;
}

interface CertificadoRow {
  id: string;
  usuario_id: string;
  tipo: CertificateType;
  fecha_solicitud: string;
  codigo_verificacion: string;
  folio: string;
  destinatario: string;
  estado: 'Emitido';
}

function unwrapRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapUsuarioRow(row: UsuarioRow): StudentProfile {
  const defaultAvatar =
    row.rol === 'alumno'
      ? DEFAULT_STUDENT_AVATAR_URL
      : DEFAULT_FACULTY_AVATAR_URL;

  return {
    id: row.id,
    rol: row.rol,
    legajo: row.legajo ?? 'SIN-LEG',
    fullName: row.nombre_completo,
    dni: row.dni ?? '—',
    email: row.email,
    phone: row.telefono ?? '—',
    career: row.carrera ?? DEFAULT_CAREER,
    faculty: row.facultad ?? FACULTY_NAME,
    planCode: row.plan_codigo ?? 'Res. N° 1096/15 CGE',
    cohort: row.cohorte ?? 2026,
    campus: row.sede ?? 'Sede Central',
    regularityStatus: row.regularidad ?? 'Regular Activo',
    avatarUrl: row.avatar_url || defaultAvatar,
  };
}

function formatIsoTimestamp(ts: string): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return ts;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

function mapEstadoToHistory(estado: string): RecordResultType | null {
  if (estado === 'Aprobada' || estado === 'Aprobado') return 'Aprobada';
  if (estado === 'Promoción' || estado === 'Promocionado') return 'Promoción';
  if (estado === 'Regularizada' || estado === 'Regularizado') {
    return 'Regularizada';
  }
  if (
    estado === 'Desaprobada' ||
    estado === 'Desaprobado' ||
    estado === 'Libre'
  ) {
    return 'Desaprobada';
  }
  if (estado === 'Equivalencia') return 'Equivalencia';
  return null;
}

export async function fetchUsuarioById(
  userId: string,
  fallbackEmail?: string,
): Promise<StudentProfile> {
  const supabase = getSupabaseClient();

  const { data: byId, error: idErr } = await supabase
    .from('usuarios')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (idErr) {
    throw new Error(
      `No se pudo consultar public.usuarios por id: ${idErr.message}`,
    );
  }
  if (byId) {
    return mapUsuarioRow(byId as UsuarioRow);
  }

  if (fallbackEmail) {
    const { data: byEmail, error: emailErr } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', fallbackEmail)
      .maybeSingle();

    if (emailErr) {
      throw new Error(
        `No se pudo verificar el usuario por email: ${emailErr.message}`,
      );
    }
    if (byEmail) {
      return mapUsuarioRow(byEmail as UsuarioRow);
    }
  }

  throw new Error(
    'Usuario autenticado sin registro asociado en public.usuarios.',
  );
}

/**
 * Carga el plan de estudios completo desde materias y correlativas (incluyendo carrera).
 */
export async function fetchSubjectsWithCorrelatives(): Promise<Subject[]> {
  const supabase = getSupabaseClient();

  const [materiasRes, correlativasRes] = await Promise.all([
    supabase
      .from('materias')
      .select(
        'codigo, nombre, carrera, anio, regimen, horas_semanales, creditos, es_optativa',
      )
      .order('anio', { ascending: true })
      .order('codigo', { ascending: true }),
    supabase
      .from('correlativas')
      .select('materia_codigo, correlativa_codigo, tipo_requisito'),
  ]);

  if (materiasRes.error) {
    throw new Error(`Error al cargar materias: ${materiasRes.error.message}`);
  }
  if (correlativasRes.error) {
    throw new Error(
      `Error al cargar correlativas: ${correlativasRes.error.message}`,
    );
  }

  const materias = (materiasRes.data ?? []) as MateriaRow[];
  const correlativas = (correlativasRes.data ?? []) as CorrelativaRow[];

  return materias.map((m) => {
    const reqs = correlativas.filter((c) => c.materia_codigo === m.codigo);
    return {
      code: m.codigo,
      name: m.nombre,
      career: m.carrera ?? DEFAULT_CAREER,
      year: m.anio,
      term: m.regimen,
      weeklyHours: m.horas_semanales,
      credits: m.creditos,
      isElective: Boolean(m.es_optativa),
      reqRegularToEnroll: reqs
        .filter((r) => r.tipo_requisito === 'regular_cursar')
        .map((r) => r.correlativa_codigo),
      reqApprovedToEnroll: reqs
        .filter((r) => r.tipo_requisito === 'aprobada_cursar')
        .map((r) => r.correlativa_codigo),
      reqApprovedToPassFinal: reqs
        .filter((r) => r.tipo_requisito === 'aprobada_final')
        .map((r) => r.correlativa_codigo),
    };
  });
}

/**
 * Carga comisiones y mesas de examen desde oferta_academica (multi-carrera).
 */
export async function fetchAcademicOffer(): Promise<{
  commissions: Commission[];
  examTables: ExamTable[];
}> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('oferta_academica')
    .select('*, materias(nombre, carrera)')
    .order('materia_codigo', { ascending: true });

  if (error) {
    throw new Error(`Error al consultar oferta_academica: ${error.message}`);
  }

  const rows = (data ?? []) as OfertaRow[];

  const commissions: Commission[] = rows
    .filter((r) => r.tipo === 'cursada')
    .map((r) => {
      const mat = unwrapRelation(r.materias);
      return {
        id: r.id,
        subjectCode: r.materia_codigo,
        career: r.carrera ?? mat?.carrera ?? DEFAULT_CAREER,
        code: r.codigo_comision_o_llamado,
        shift: (r.turno as Commission['shift']) || 'Noche',
        schedule: r.horario_o_hora,
        professorId: r.docente_id,
        professor: r.docente_o_tribunal,
        buildingRoom: r.aula,
        maxCapacity: r.cupo_maximo,
        enrolledCount: r.cupo_ocupado,
        period: r.periodo,
      };
    });

  const examTables: ExamTable[] = rows
    .filter((r) => r.tipo === 'examen_final')
    .map((r) => {
      const mat = unwrapRelation(r.materias);
      return {
        id: r.id,
        subjectCode: r.materia_codigo,
        career: r.carrera ?? mat?.carrera ?? DEFAULT_CAREER,
        turnName: r.periodo,
        callLabel: r.codigo_comision_o_llamado,
        date: r.fecha_examen ?? new Date().toISOString().slice(0, 10),
        time: r.horario_o_hora,
        professorId: r.docente_id,
        tribunal: r.docente_o_tribunal,
        room: r.aula,
        allowedConditions:
          r.condiciones_permitidas && r.condiciones_permitidas.length > 0
            ? (r.condiciones_permitidas as ('Regular' | 'Libre')[])
            : ['Regular', 'Libre'],
        maxCapacity: r.cupo_maximo,
        enrolledCount: r.cupo_ocupado,
      };
    });

  return { commissions, examTables };
}

export async function fetchStudentInscripcionesAndHistory(
  usuarioId: string,
): Promise<{
  courseEnrollments: CourseEnrollment[];
  examEnrollments: ExamEnrollment[];
  records: AcademicRecordEntry[];
}> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('inscripciones')
    .select(
      'id, usuario_id, oferta_id, materia_codigo, acta_id, tipo, condicion, codigo_comprobante, estado, nota, libro_folio, fecha_inscripcion, materias(nombre), oferta_academica(codigo_comision_o_llamado, docente_o_tribunal, periodo), actas(id, codigo_acta, libro_folio, fecha, estado)',
    )
    .eq('usuario_id', usuarioId)
    .neq('estado', 'Dada de baja')
    .order('fecha_inscripcion', { ascending: false });

  if (error) {
    throw new Error(`Error al consultar inscripciones: ${error.message}`);
  }

  const rows = (data ?? []) as InscripcionRow[];
  const courseEnrollments: CourseEnrollment[] = [];
  const examEnrollments: ExamEnrollment[] = [];
  const records: AcademicRecordEntry[] = [];

  for (const row of rows) {
    const historyResult = mapEstadoToHistory(row.estado);

    if (historyResult) {
      const mat = unwrapRelation(row.materias);
      const offer = unwrapRelation(row.oferta_academica);
      const acta = unwrapRelation(row.actas);
      const isoDate = acta?.fecha ?? row.fecha_inscripcion.slice(0, 10);

      records.push({
        id: row.id,
        subjectCode: row.materia_codigo,
        subjectName: mat?.nombre ?? row.materia_codigo,
        date: isoDate,
        result: historyResult,
        grade: row.nota,
        actaCode: acta?.codigo_acta ?? row.codigo_comprobante,
        bookFolio: row.libro_folio ?? acta?.libro_folio ?? 'S/D',
        period: offer?.periodo ?? 'Ciclo 2026',
      });
    } else if (
      row.tipo === 'cursada' &&
      (row.estado === 'Activa' || row.estado === 'Cursando')
    ) {
      courseEnrollments.push({
        id: row.id,
        subjectCode: row.materia_codigo,
        commissionId: row.oferta_id,
        enrolledAt: formatIsoTimestamp(row.fecha_inscripcion),
        receiptCode: row.codigo_comprobante,
        status: 'Activa',
      });
    } else if (
      row.tipo === 'examen_final' &&
      (row.estado === 'Inscripto' || row.estado === 'Activa')
    ) {
      examEnrollments.push({
        id: row.id,
        examTableId: row.oferta_id,
        subjectCode: row.materia_codigo,
        condition: row.condicion === 'Libre' ? 'Libre' : 'Regular',
        enrolledAt: formatIsoTimestamp(row.fecha_inscripcion),
        receiptCode: row.codigo_comprobante,
        status: 'Inscripto',
      });
    }
  }

  return { courseEnrollments, examEnrollments, records };
}

export async function enrollInOferta(params: {
  usuarioId: string;
  ofertaId: string;
  subjectCode: string;
  tipo: 'cursada' | 'examen_final';
  condicion: 'Cursando' | 'Regular' | 'Libre';
  currentEnrolledCount: number;
}): Promise<{ receiptCode: string; enrollmentId: string; enrolledAt: string }> {
  const supabase = getSupabaseClient();
  const receiptCode = generateVerificationCode(
    params.tipo === 'cursada' ? 'GUAR' : 'EXA',
  );
  const estado = params.tipo === 'cursada' ? 'Activa' : 'Inscripto';

  const { data, error } = await supabase
    .from('inscripciones')
    .insert({
      usuario_id: params.usuarioId,
      oferta_id: params.ofertaId,
      materia_codigo: params.subjectCode,
      tipo: params.tipo,
      condicion: params.condicion,
      codigo_comprobante: receiptCode,
      estado,
    })
    .select('id, codigo_comprobante, fecha_inscripcion')
    .single();

  if (error) {
    throw new Error(`No se pudo registrar la inscripción: ${error.message}`);
  }

  await supabase
    .from('oferta_academica')
    .update({ cupo_ocupado: params.currentEnrolledCount + 1 })
    .eq('id', params.ofertaId);

  return {
    enrollmentId: data.id as string,
    receiptCode: (data.codigo_comprobante as string) || receiptCode,
    enrolledAt: formatIsoTimestamp(data.fecha_inscripcion as string),
  };
}

export async function dropInscripcion(params: {
  enrollmentId: string;
  ofertaId: string;
  currentEnrolledCount: number;
}): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from('inscripciones')
    .update({ estado: 'Dada de baja' })
    .eq('id', params.enrollmentId);

  if (error) {
    throw new Error(`No se pudo anular la inscripción: ${error.message}`);
  }

  await supabase
    .from('oferta_academica')
    .update({ cupo_ocupado: Math.max(0, params.currentEnrolledCount - 1) })
    .eq('id', params.ofertaId);
}

/**
 * Para Docentes y Admin: lista todas las comisiones/actas de todas las carreras (para admin)
 * o las asignadas al docente.
 */
export async function fetchManagementActas(
  profile: StudentProfile,
): Promise<AcademicActa[]> {
  const supabase = getSupabaseClient();

  let ofertaQuery = supabase
    .from('oferta_academica')
    .select('*, materias(nombre, carrera)')
    .order('materia_codigo', { ascending: true });

  if (profile.rol === 'docente') {
    const { data: assigned } = await supabase
      .from('oferta_academica')
      .select('id')
      .or(
        `docente_id.eq.${profile.id},docente_o_tribunal.ilike.%${profile.fullName}%`,
      );

    if (assigned && assigned.length > 0) {
      ofertaQuery = ofertaQuery.in(
        'id',
        assigned.map((a) => a.id as string),
      );
    }
  }

  const [ofertaRes, actasRes, inscripcionesRes] = await Promise.all([
    ofertaQuery,
    supabase
      .from('actas')
      .select(
        '*, materias(nombre), oferta_academica(codigo_comision_o_llamado, docente_o_tribunal, periodo)',
      )
      .order('fecha', { ascending: false }),
    supabase
      .from('inscripciones')
      .select(
        'id, usuario_id, oferta_id, materia_codigo, acta_id, tipo, condicion, codigo_comprobante, estado, nota, fecha_inscripcion, usuarios(nombre_completo, legajo, dni)',
      )
      .neq('estado', 'Dada de baja')
      .order('fecha_inscripcion', { ascending: true }),
  ]);

  if (ofertaRes.error) {
    throw new Error(
      `Error al consultar comisiones/mesas: ${ofertaRes.error.message}`,
    );
  }
  if (inscripcionesRes.error) {
    throw new Error(
      `Error al consultar inscripciones de actas: ${inscripcionesRes.error.message}`,
    );
  }

  const ofertas = (ofertaRes.data ?? []) as OfertaRow[];
  const actas = (actasRes.data ?? []) as ActaTableRow[];
  const inscripciones = (inscripcionesRes.data ?? []) as InscripcionRow[];

  const actaByOferta = new Map<string, ActaTableRow>();
  for (const a of actas) {
    actaByOferta.set(a.oferta_id, a);
  }

  return ofertas.map((offer) => {
    const mat = unwrapRelation(offer.materias);
    const linkedActa = actaByOferta.get(offer.id);
    const offerInscripciones = inscripciones.filter(
      (ins) => ins.oferta_id === offer.id,
    );

    const roster: ActaRosterRow[] = offerInscripciones.map((ins) => {
      const usr = unwrapRelation(ins.usuarios);
      return {
        inscripcionId: ins.id,
        usuarioId: ins.usuario_id,
        studentLegajo: usr?.legajo ?? 'S/L',
        studentName: usr?.nombre_completo ?? 'Estudiante',
        dni: usr?.dni ?? '—',
        receiptCode: ins.codigo_comprobante,
        condition: (ins.estado as InscripcionGradingState) || 'Cursando',
        grade: ins.nota,
      };
    });

    const fallbackCode = `${
      offer.tipo === 'cursada' ? 'ACT-C' : 'ACT-E'
    }-${offer.codigo_comision_o_llamado}`;

    return {
      id: linkedActa?.codigo_acta ?? offer.id,
      actaId: linkedActa?.id,
      codigoActa: linkedActa?.codigo_acta ?? fallbackCode,
      type: offer.tipo === 'cursada' ? 'Cursada' : 'Examen Final',
      ofertaId: offer.id,
      subjectCode: offer.materia_codigo,
      subjectName: mat?.nombre ?? offer.materia_codigo,
      career: offer.carrera ?? mat?.carrera ?? DEFAULT_CAREER,
      commissionOrTurn: `${offer.codigo_comision_o_llamado} · ${offer.periodo}`,
      professor: offer.docente_o_tribunal,
      date:
        linkedActa?.fecha ??
        offer.fecha_examen ??
        new Date().toISOString().slice(0, 10),
      status: linkedActa?.estado ?? 'Abierta',
      roster,
    };
  });
}

export async function updateInscripcionGradeAndState(
  inscripcionId: string,
  patch: Partial<ActaRosterRow>,
): Promise<void> {
  const supabase = getSupabaseClient();
  const payload: { estado?: string; nota?: number | null } = {};
  if (patch.condition !== undefined) payload.estado = patch.condition;
  if (patch.grade !== undefined) payload.nota = patch.grade;

  const { error } = await supabase
    .from('inscripciones')
    .update(payload)
    .eq('id', inscripcionId);

  if (error) {
    throw new Error(
      `Error al actualizar nota/estado en inscripciones: ${error.message}`,
    );
  }
}

export async function closeActaInDb(params: {
  acta: AcademicActa;
  docenteId: string;
}): Promise<string> {
  const supabase = getSupabaseClient();
  let actaRecordId = params.acta.actaId;

  if (actaRecordId) {
    const { error } = await supabase
      .from('actas')
      .update({ estado: 'Cerrada' })
      .eq('id', actaRecordId);

    if (error) {
      throw new Error(`Error al cerrar el acta: ${error.message}`);
    }
  } else {
    const { data, error } = await supabase
      .from('actas')
      .insert({
        codigo_acta: params.acta.codigoActa,
        tipo: params.acta.type,
        oferta_id: params.acta.ofertaId,
        materia_codigo: params.acta.subjectCode,
        docente_id: params.docenteId,
        periodo: params.acta.commissionOrTurn,
        fecha: params.acta.date,
        libro_folio: `L17 / F${Math.floor(100 + Math.random() * 199)}`,
        estado: 'Cerrada',
      })
      .select('id')
      .single();

    if (error) {
      throw new Error(`Error al registrar cierre de acta: ${error.message}`);
    }
    actaRecordId = data.id as string;
  }

  await supabase
    .from('inscripciones')
    .update({ acta_id: actaRecordId })
    .eq('oferta_id', params.acta.ofertaId)
    .neq('estado', 'Dada de baja');

  return actaRecordId;
}

export async function createCommissionInDb(
  comData: Omit<Commission, 'id' | 'enrolledCount'>,
): Promise<Commission> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('oferta_academica')
    .insert({
      tipo: 'cursada',
      materia_codigo: comData.subjectCode,
      carrera: comData.career ?? DEFAULT_CAREER,
      codigo_comision_o_llamado: comData.code,
      turno: comData.shift,
      horario_o_hora: comData.schedule,
      docente_id: comData.professorId ?? null,
      docente_o_tribunal: comData.professor,
      aula: comData.buildingRoom,
      cupo_maximo: comData.maxCapacity,
      cupo_ocupado: 0,
      periodo: comData.period,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Error al crear comisión: ${error.message}`);
  }

  const row = data as OfertaRow;
  return {
    id: row.id,
    subjectCode: row.materia_codigo,
    career: row.carrera ?? DEFAULT_CAREER,
    code: row.codigo_comision_o_llamado,
    shift: (row.turno as Commission['shift']) || 'Noche',
    schedule: row.horario_o_hora,
    professorId: row.docente_id,
    professor: row.docente_o_tribunal,
    buildingRoom: row.aula,
    maxCapacity: row.cupo_maximo,
    enrolledCount: row.cupo_ocupado,
    period: row.periodo,
  };
}

export async function createExamTableInDb(
  tableData: Omit<ExamTable, 'id' | 'enrolledCount'>,
): Promise<ExamTable> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('oferta_academica')
    .insert({
      tipo: 'examen_final',
      materia_codigo: tableData.subjectCode,
      carrera: tableData.career ?? DEFAULT_CAREER,
      codigo_comision_o_llamado: tableData.callLabel,
      horario_o_hora: tableData.time,
      fecha_examen: tableData.date,
      docente_id: tableData.professorId ?? null,
      docente_o_tribunal: tableData.tribunal,
      aula: tableData.room,
      cupo_maximo: tableData.maxCapacity,
      cupo_ocupado: 0,
      periodo: tableData.turnName,
      condiciones_permitidas: tableData.allowedConditions,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Error al crear mesa de examen: ${error.message}`);
  }

  const row = data as OfertaRow;
  return {
    id: row.id,
    subjectCode: row.materia_codigo,
    career: row.carrera ?? DEFAULT_CAREER,
    turnName: row.periodo,
    callLabel: row.codigo_comision_o_llamado,
    date: row.fecha_examen ?? tableData.date,
    time: row.horario_o_hora,
    professorId: row.docente_id,
    tribunal: row.docente_o_tribunal,
    room: row.aula,
    allowedConditions:
      (row.condiciones_permitidas as ('Regular' | 'Libre')[]) ?? [
        'Regular',
        'Libre',
      ],
    maxCapacity: row.cupo_maximo,
    enrolledCount: row.cupo_ocupado,
  };
}

export async function fetchStudentsDirectory(): Promise<CampusStudentSummary[]> {
  const supabase = getSupabaseClient();
  const [usersRes, insRes] = await Promise.all([
    supabase
      .from('usuarios')
      .select(
        'id, legajo, nombre_completo, dni, carrera, cohorte, regularidad',
      )
      .eq('rol', 'alumno')
      .order('nombre_completo', { ascending: true }),
    supabase.from('inscripciones').select('usuario_id, estado, nota'),
  ]);

  if (usersRes.error) {
    throw new Error(
      `Error al cargar padrón de alumnos: ${usersRes.error.message}`,
    );
  }

  const users = (usersRes.data ?? []) as Pick<
    UsuarioRow,
    | 'id'
    | 'legajo'
    | 'nombre_completo'
    | 'dni'
    | 'carrera'
    | 'cohorte'
    | 'regularidad'
  >[];
  const inscripciones = (insRes.data ?? []) as {
    usuario_id: string;
    estado: string;
    nota: number | null;
  }[];

  return users.map((u) => {
    const userIns = inscripciones.filter((i) => i.usuario_id === u.id);
    const approvedGrades: number[] = [];
    for (const i of userIns) {
      const mapped = mapEstadoToHistory(i.estado);
      if (mapped && isApprovedResult(mapped) && i.nota !== null) {
        approvedGrades.push(i.nota);
      }
    }
    const avg =
      approvedGrades.length > 0
        ? approvedGrades.reduce((sum, g) => sum + g, 0) / approvedGrades.length
        : 0;

    return {
      id: u.id,
      legajo: u.legajo ?? 'S/L',
      fullName: u.nombre_completo,
      dni: u.dni ?? '—',
      career: u.carrera ?? DEFAULT_CAREER,
      cohort: u.cohorte ?? 2026,
      regularity: u.regularidad ?? 'Regular Activo',
      approvedCount: approvedGrades.length,
      average: Number(avg.toFixed(2)),
    };
  });
}

export async function fetchUserCertificates(
  usuarioId: string,
): Promise<CertificateRequest[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('certificados')
    .select('*')
    .eq('usuario_id', usuarioId)
    .order('fecha_solicitud', { ascending: false });

  if (error) {
    return [];
  }

  return ((data ?? []) as CertificadoRow[]).map((row) => ({
    id: row.id,
    type: row.tipo,
    requestedAt: formatIsoTimestamp(row.fecha_solicitud),
    verificationCode: row.codigo_verificacion,
    folio: row.folio,
    recipient: row.destinatario,
    status: row.estado,
  }));
}

export async function createUserCertificate(params: {
  usuarioId: string;
  type: CertificateType;
  recipient: string;
}): Promise<CertificateRequest> {
  const supabase = getSupabaseClient();
  const randomFolio = Math.floor(4900 + Math.random() * 5000);
  const shortType = params.type.includes('Regular')
    ? 'AR'
    : params.type.includes('Analítico')
    ? 'AP'
    : params.type.includes('Examen')
    ? 'EX'
    : 'PC';
  const verificationCode = `NC-${shortType}-${Math.floor(
    1000 + Math.random() * 8999,
  )}-${Math.floor(100 + Math.random() * 899)}B`;
  const folio = `Folio Digital 00${randomFolio}/26`;

  const { data, error } = await supabase
    .from('certificados')
    .insert({
      usuario_id: params.usuarioId,
      tipo: params.type,
      codigo_verificacion: verificationCode,
      folio,
      destinatario: params.recipient,
      estado: 'Emitido',
    })
    .select('*')
    .single();

  if (error) {
    return {
      id: `CERT-${Date.now()}`,
      type: params.type,
      requestedAt: formatIsoTimestamp(new Date().toISOString()),
      verificationCode,
      folio,
      recipient: params.recipient,
      status: 'Emitido',
    };
  }

  const row = data as CertificadoRow;
  return {
    id: row.id,
    type: row.tipo,
    requestedAt: formatIsoTimestamp(row.fecha_solicitud),
    verificationCode: row.codigo_verificacion,
    folio: row.folio,
    recipient: row.destinatario,
    status: row.estado,
  };
}