import {
  createEphemeralSupabaseClient,
  getSupabaseClient,
  isSupabaseConfigured,
} from '../lib/supabase';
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
  InscripcionGradingState,
  RecordResultType,
  RegistrationPayload,
  StudentProfile,
  Subject,
  TermType,
  UserRole,
} from '../types/academic';
import { generateVerificationCode, isApprovedResult } from '../utils/correlatives';
import {
  CGE_CAREER_SPECS,
  CGE_SUBJECTS,
  buildCgePlansMigrationSql,
} from './cgePlansData';
import {
  DEMO_FACULTY_AVATAR_SVG,
  DEMO_SEAL_SVG,
  DEMO_STUDENT_AVATAR_SVG,
  mockAdminCreateUser,
  mockAdminDeleteUser,
  mockAdminUpdateUser,
  mockCloseActa,
  mockCreateCareer,
  mockCreateCertificate,
  mockCreateCommission,
  mockCreateExamTable,
  mockCreateSubject,
  mockDeleteCareer,
  mockDeleteCommission,
  mockDeleteExamTable,
  mockDeleteSubject,
  mockDropInscripcion,
  mockEnrollInOferta,
  mockFetchActas,
  mockFetchAllUsers,
  mockFetchCareers,
  mockFetchCertificates,
  mockFetchOffer,
  mockFetchStudentData,
  mockFetchSubjects,
  mockFetchUsuario,
  mockGenerateBaseOffer,
  mockImportOfficialCgePlans,
  mockRegisterUser,
  mockReopenActa,
  mockUpdateActaRow,
  mockUpdateCareer,
  mockUpdateSubject,
  mockUpdateUserApprovalStatus,
} from './mockAcademicData';

export const CGE_PLANS_SQL = buildCgePlansMigrationSql();

export const INSTITUTION_NAME = 'Nexo Campus · Universidad Nacional';
export const FACULTY_NAME = 'Facultad de Ingeniería y Ciencias Exactas';
export const UNIVERSITY_SEAL_URL = DEMO_SEAL_SVG;
export const DEFAULT_STUDENT_AVATAR_URL = DEMO_STUDENT_AVATAR_SVG;
export const DEFAULT_FACULTY_AVATAR_URL = DEMO_FACULTY_AVATAR_SVG;

const DEFAULT_CAREER = 'Ingeniería en Sistemas de Información';

interface CarreraRow {
  id: string;
  codigo: string;
  nombre: string;
  facultad: string;
  plan_codigo: string;
  duracion_anios: number;
  sede: string;
}

interface UsuarioRow {
  id: string;
  email: string;
  nombre_completo: string;
  dni: string | null;
  legajo: string | null;
  rol: UserRole;
  estado_aprobacion?: AccountApprovalStatus | null;
  carrera: string | null;
  facultad: string | null;
  plan_codigo: string | null;
  cohorte: number | null;
  sede: string | null;
  telefono: string | null;
  regularidad: string | null;
  avatar_url: string | null;
  created_at?: string | null;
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

export const SUPABASE_USERS_MIGRATION_SQL = `create table if not exists public.carreras (
  id uuid primary key default gen_random_uuid(),
  codigo text unique not null,
  nombre text unique not null,
  facultad text not null default 'Facultad de Ingeniería y Ciencias Exactas',
  plan_codigo text not null default 'Plan 2023 · Res. CS 412/22',
  duracion_anios integer not null default 5,
  sede text not null default 'Campus Central',
  created_at timestamptz default now()
);
alter table public.usuarios drop constraint if exists usuarios_id_fkey;
alter table public.usuarios alter column id set default gen_random_uuid();
alter table public.usuarios alter column dni drop not null;
alter table public.usuarios alter column legajo drop not null;
alter table public.usuarios add column if not exists estado_aprobacion text not null default 'aprobado';
alter table public.materias add column if not exists carrera text default 'Ingeniería en Sistemas de Información';
alter table public.oferta_academica add column if not exists carrera text default 'Ingeniería en Sistemas de Información';
alter table public.oferta_academica add column if not exists condiciones_permitidas text[] default array['Regular', 'Libre'];
alter table public.inscripciones add column if not exists acta_id uuid;
alter table public.inscripciones add column if not exists libro_folio text;
alter table public.inscripciones drop constraint if exists inscripciones_estado_check;
alter table public.inscripciones add constraint inscripciones_estado_check check (
  estado in ('Activa', 'Inscripto', 'Cursando', 'Regularizada', 'Aprobada', 'Promoción', 'Desaprobada', 'Equivalencia', 'Libre', 'Ausente', 'Dada de baja')
);
drop policy if exists "Lectura usuarios autenticados" on public.usuarios;
drop policy if exists "Gestión usuarios autenticados y registro" on public.usuarios;
create policy "Gestión usuarios autenticados y registro" on public.usuarios for all to authenticated using (true) with check (true);
drop policy if exists "Registro inicial usuario" on public.usuarios;
create policy "Registro inicial usuario" on public.usuarios for insert to anon with check (rol in ('alumno', 'docente'));
alter table public.carreras enable row level security;
drop policy if exists "Lectura publica carreras para registro" on public.carreras;
create policy "Lectura publica carreras para registro" on public.carreras for select to anon, authenticated using (true);
drop policy if exists "Gestión carreras autenticada" on public.carreras;
create policy "Gestión carreras autenticada" on public.carreras for all to authenticated using (true) with check (true);
drop policy if exists "Lectura materias autenticadas" on public.materias;
drop policy if exists "Gestión materias autenticadas" on public.materias;
create policy "Gestión materias autenticadas" on public.materias for all to authenticated using (true) with check (true);
drop policy if exists "Lectura correlativas autenticadas" on public.correlativas;
drop policy if exists "Gestión correlativas autenticadas" on public.correlativas;
create policy "Gestión correlativas autenticadas" on public.correlativas for all to authenticated using (true) with check (true);
drop policy if exists "Lectura y gestión oferta autenticada" on public.oferta_academica;
create policy "Lectura y gestión oferta autenticada" on public.oferta_academica for all to authenticated using (true) with check (true);
drop policy if exists "Gestión de actas autenticada" on public.actas;
create policy "Gestión de actas autenticada" on public.actas for all to authenticated using (true) with check (true);
drop policy if exists "Gestión de inscripciones autenticada" on public.inscripciones;
create policy "Gestión de inscripciones autenticada" on public.inscripciones for all to authenticated using (true) with check (true);
drop policy if exists "Gestión de certificados autenticada" on public.certificados;
create policy "Gestión de certificados autenticada" on public.certificados for all to authenticated using (true) with check (true);
insert into public.usuarios (id, email, nombre_completo, dni, legajo, rol, estado_aprobacion, regularidad)
select au.id, lower(au.email), coalesce(nullif(au.raw_user_meta_data->>'nombre_completo', ''), split_part(au.email, '@', 1)), coalesce(nullif(au.raw_user_meta_data->>'dni', ''), 'PEND-' || substr(replace(au.id::text, '-', ''), 1, 6)), 'PEND-' || substr(replace(au.id::text, '-', ''), 1, 4), case when (au.raw_user_meta_data->>'rol') in ('alumno', 'docente', 'admin') then (au.raw_user_meta_data->>'rol') else 'alumno' end, 'pendiente', 'Pendiente de Aprobación'
from auth.users au
where au.email is not null and not exists (select 1 from public.usuarios pu where pu.id = au.id or lower(pu.email) = lower(au.email));`;

export async function checkSupabaseAdminSetupError(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = getSupabaseClient();
  const [colCheck, careerCheck] = await Promise.all([
    supabase.from('usuarios').select('estado_aprobacion').limit(1),
    supabase.from('carreras').select('id').limit(1),
  ]);

  if (colCheck.error && isMissingColumnError(colCheck.error, 'estado_aprobacion')) {
    return 'Tu base de Supabase usa el esquema anterior (falta la columna estado_aprobacion y las políticas de escritura/registro en public.usuarios). Ejecutá el SQL de actualización para habilitar altas, aprobaciones y sincronizar cuentas existentes en Auth.';
  }
  if (careerCheck.error) {
    return 'Tu base de Supabase aún no tiene aplicadas las tablas/políticas actualizadas (carreras y permisos completos de usuarios). Ejecutá el SQL de actualización en Supabase SQL Editor.';
  }
  return null;
}

function isMissingColumnError(
  error: { message?: string; code?: string } | null | undefined,
  columnName?: string,
): boolean {
  if (!error) return false;
  const msg = (error.message ?? '').toLowerCase();
  const isMissing =
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    msg.includes('does not exist') ||
    msg.includes('could not find') ||
    msg.includes('schema cache');
  if (!isMissing) return false;
  return columnName ? msg.includes(columnName.toLowerCase()) : true;
}

function isRlsOrPermissionError(
  error: { message?: string; code?: string } | null | undefined,
): boolean {
  if (!error) return false;
  const msg = (error.message ?? '').toLowerCase();
  return (
    error.code === '42501' ||
    msg.includes('row-level security') ||
    msg.includes('permission denied')
  );
}

function deriveApprovalStatus(row: UsuarioRow): AccountApprovalStatus {
  if (
    row.estado_aprobacion === 'pendiente' ||
    row.estado_aprobacion === 'aprobado' ||
    row.estado_aprobacion === 'rechazado'
  ) {
    return row.estado_aprobacion;
  }
  const reg = (row.regularidad ?? '').toLowerCase();
  if (reg.includes('pendiente')) return 'pendiente';
  if (reg.includes('rechazad') || reg.includes('suspendid')) return 'rechazado';
  return 'aprobado';
}

function mapUsuarioRow(row: UsuarioRow): StudentProfile {
  const defaultAvatar =
    row.rol === 'alumno'
      ? DEFAULT_STUDENT_AVATAR_URL
      : DEFAULT_FACULTY_AVATAR_URL;

  const matchedCgeByPlan = row.plan_codigo
    ? CGE_CAREER_SPECS.find(
        (c) =>
          c.planCode.toLowerCase().includes(row.plan_codigo!.toLowerCase()) ||
          row.plan_codigo!.toLowerCase().includes(c.code.toLowerCase()),
      )
    : undefined;

  return {
    id: row.id,
    rol: row.rol,
    approvalStatus: deriveApprovalStatus(row),
    legajo: row.legajo ?? 'SIN-LEG',
    fullName: row.nombre_completo,
    dni: row.dni ?? '—',
    email: row.email,
    phone: row.telefono ?? '—',
    career: row.carrera || matchedCgeByPlan?.name || DEFAULT_CAREER,
    faculty: row.facultad ?? matchedCgeByPlan?.faculty ?? FACULTY_NAME,
    planCode: row.plan_codigo ?? matchedCgeByPlan?.planCode ?? 'Plan 2023 · Res. CS 412/22',
    cohort: row.cohorte ?? 2026,
    campus: row.sede ?? matchedCgeByPlan?.campus ?? 'Campus Central',
    regularityStatus: row.regularidad ?? 'Regular Activo',
    avatarUrl: row.avatar_url || defaultAvatar,
    createdAt: row.created_at ?? undefined,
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

export async function registerUserAccount(
  payload: RegistrationPayload,
): Promise<StudentProfile> {
  if (!isSupabaseConfigured) {
    return mockRegisterUser(payload);
  }

  const supabase = getSupabaseClient();
  const cleanEmail = payload.email.trim().toLowerCase();
  const cleanName = payload.fullName.trim();
  const cleanDni = payload.dni.trim();
  const cleanPhone = payload.phone?.trim() || null;
  const cleanCareer = payload.career || DEFAULT_CAREER;
  const cleanCampus = payload.campus?.trim() || 'Campus Central';

  const { data: authData, error: authErr } = await supabase.auth.signUp({
    email: cleanEmail,
    password: payload.password,
    options: {
      data: {
        nombre_completo: cleanName,
        rol: payload.rol,
        dni: cleanDni,
        telefono: cleanPhone,
        carrera: cleanCareer,
        sede: cleanCampus,
        estado_aprobacion: 'pendiente',
      },
    },
  });

  let targetUserId = authData.user?.id;
  let hasActiveSession = Boolean(authData.session);

  const alreadyRegisteredInAuth =
    Boolean(authErr && authErr.message.toLowerCase().includes('already registered')) ||
    (Boolean(authData.user) &&
      Array.isArray(authData.user?.identities) &&
      authData.user?.identities.length === 0);

  if (alreadyRegisteredInAuth) {
    // Si el usuario ya existía en Auth (por ej. de un intento previo sin fila en public.usuarios),
    // verificamos contraseña e intentamos crearle el perfil pendiente si aún no existe.
    const { data: signInData, error: signInErr } =
      await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: payload.password,
      });

    if (signInErr || !signInData.user) {
      throw new Error('Ya existe una cuenta registrada con ese correo.');
    }

    const { data: existingProfile } = await supabase
      .from('usuarios')
      .select('id')
      .or(`id.eq.${signInData.user.id},email.ilike.${cleanEmail}`)
      .maybeSingle();

    if (existingProfile) {
      await supabase.auth.signOut();
      throw new Error('Ya existe una cuenta registrada con ese correo.');
    }

    targetUserId = signInData.user.id;
    hasActiveSession = true;
  } else if (authErr || !targetUserId) {
    const rawAuthMsg = (authErr?.message ?? '').toLowerCase();
    const isRateLimit =
      authErr?.status === 429 ||
      rawAuthMsg.includes('rate limit') ||
      rawAuthMsg.includes('too many') ||
      rawAuthMsg.includes('security purposes');
    if (isRateLimit) {
      throw new Error(
        'Supabase Auth alcanzó el límite temporal de envíos de correo (429). Esperá unos minutos, desactivá "Confirm email" en Supabase (Authentication > Providers > Email) o pedile al Administrador que cree tu usuario directamente.',
      );
    }
    throw new Error(authErr?.message ?? 'No se pudo completar el registro.');
  }

  const pendingLegajo = `PEND-${Math.floor(1000 + Math.random() * 8999)}`;
  const baseInsert = {
    id: targetUserId,
    email: cleanEmail,
    nombre_completo: cleanName,
    dni: cleanDni,
    telefono: cleanPhone,
    legajo: pendingLegajo,
    rol: payload.rol,
    carrera: cleanCareer,
    facultad: FACULTY_NAME,
    plan_codigo:
      payload.rol === 'docente' ? 'Cuerpo Docente' : 'Plan 2023 · Res. CS 412/22',
    cohorte: new Date().getFullYear(),
    sede: cleanCampus,
    regularidad: 'Pendiente de Aprobación',
  };

  const buildPendingFallbackProfile = (): StudentProfile => ({
    id: targetUserId!,
    rol: payload.rol,
    approvalStatus: 'pendiente',
    legajo: pendingLegajo,
    fullName: cleanName,
    dni: cleanDni,
    email: cleanEmail,
    phone: cleanPhone ?? '—',
    career: cleanCareer,
    faculty: FACULTY_NAME,
    planCode:
      payload.rol === 'docente' ? 'Cuerpo Docente' : 'Plan 2023 · Res. CS 412/22',
    cohort: new Date().getFullYear(),
    campus: cleanCampus,
    regularityStatus: 'Pendiente de Aprobación',
    avatarUrl:
      payload.rol === 'alumno'
        ? DEFAULT_STUDENT_AVATAR_URL
        : DEFAULT_FACULTY_AVATAR_URL,
  });

  // IMPORTANTE: Si no hay sesión activa (registro anónimo con confirmación por mail),
  // NO debemos encadenar .select('*') porque anon solo tiene política INSERT (no SELECT),
  // lo que causaría HTTP 401 en /rest/v1/usuarios?select=*.
  let userRow: UsuarioRow | null = null;
  let insertErr: { code?: string; message: string } | null = null;

  if (hasActiveSession) {
    const res = await supabase
      .from('usuarios')
      .insert({ ...baseInsert, estado_aprobacion: 'pendiente' })
      .select('*')
      .single();
    userRow = res.data as UsuarioRow | null;
    insertErr = res.error;

    if (insertErr && isMissingColumnError(insertErr, 'estado_aprobacion')) {
      const retry = await supabase
        .from('usuarios')
        .insert(baseInsert)
        .select('*')
        .single();
      userRow = retry.data as UsuarioRow | null;
      insertErr = retry.error;
    }
  } else {
    const res = await supabase
      .from('usuarios')
      .insert({ ...baseInsert, estado_aprobacion: 'pendiente' });
    insertErr = res.error;

    if (insertErr && isMissingColumnError(insertErr, 'estado_aprobacion')) {
      const retry = await supabase.from('usuarios').insert(baseInsert);
      insertErr = retry.error;
    }
  }

  // Si un trigger en Postgres (on_auth_user_created) ya insertó la fila, la devolvemos sin error
  if (insertErr && insertErr.code === '23505') {
    if (hasActiveSession) {
      const { data: existingRow } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', targetUserId)
        .maybeSingle();
      await supabase.auth.signOut();
      if (existingRow) {
        return mapUsuarioRow(existingRow as UsuarioRow);
      }
    }
    return buildPendingFallbackProfile();
  }

  if (hasActiveSession) {
    await supabase.auth.signOut();
  }

  if (insertErr) {
    if (isRlsOrPermissionError(insertErr)) {
      throw new Error(
        'La cuenta se creó en Supabase Auth, pero las políticas RLS de public.usuarios bloquearon guardar el perfil pendiente. El administrador debe ejecutar supabase/schema.sql en el SQL Editor de Supabase.',
      );
    }
    throw new Error(
      `Cuenta creada en Auth, pero falló el registro de perfil: ${insertErr.message}`,
    );
  }

  return userRow ? mapUsuarioRow(userRow) : buildPendingFallbackProfile();
}

export async function fetchUsuarioById(
  userId: string,
  fallbackEmail?: string,
): Promise<StudentProfile> {
  if (!isSupabaseConfigured) {
    return mockFetchUsuario(fallbackEmail || userId);
  }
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
    const cleanEmail = fallbackEmail.trim().toLowerCase();
    const { data: byEmail, error: emailErr } = await supabase
      .from('usuarios')
      .select('*')
      .ilike('email', cleanEmail)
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

  // Si la cuenta existe en Supabase Auth pero no tiene fila en public.usuarios,
  // creamos su solicitud pendiente automáticamente ahora que el usuario está autenticado.
  const { data: authUserRes } = await supabase.auth.getUser();
  const authUser = authUserRes?.user;
  const meta = (authUser?.user_metadata ?? {}) as Record<string, unknown>;
  const resolvedEmail = (authUser?.email ?? fallbackEmail ?? '').trim().toLowerCase();

  if (authUser && authUser.id === userId && resolvedEmail) {
    const metaRole: UserRole =
      meta.rol === 'docente'
        ? 'docente'
        : meta.rol === 'admin'
        ? 'admin'
        : 'alumno';
    const fallbackName = resolvedEmail
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    const recoveredBase = {
      id: authUser.id,
      email: resolvedEmail,
      nombre_completo: meta.nombre_completo
        ? String(meta.nombre_completo)
        : fallbackName,
      dni: meta.dni
        ? String(meta.dni)
        : `PEND-${authUser.id.replace(/-/g, '').slice(0, 6)}`,
      telefono: meta.telefono ? String(meta.telefono) : null,
      legajo: `PEND-${Math.floor(1000 + Math.random() * 8999)}`,
      rol: metaRole === 'admin' ? 'alumno' : metaRole,
      carrera: meta.carrera ? String(meta.carrera) : DEFAULT_CAREER,
      facultad: FACULTY_NAME,
      plan_codigo:
        metaRole === 'docente' ? 'Cuerpo Docente' : 'Plan 2023 · Res. CS 412/22',
      cohorte: new Date().getFullYear(),
      sede: meta.sede ? String(meta.sede) : 'Campus Central',
      regularidad: 'Pendiente de Aprobación',
    };

    let inserted = await supabase
      .from('usuarios')
      .insert({ ...recoveredBase, estado_aprobacion: 'pendiente' })
      .select('*')
      .maybeSingle();

    if (
      inserted.error &&
      isMissingColumnError(inserted.error, 'estado_aprobacion')
    ) {
      inserted = await supabase
        .from('usuarios')
        .insert(recoveredBase)
        .select('*')
        .maybeSingle();
    }

    if (inserted.data) {
      return mapUsuarioRow(inserted.data as UsuarioRow);
    }

    if (inserted.error && isRlsOrPermissionError(inserted.error)) {
      throw new Error(
        'Tu cuenta existe en Auth, pero Supabase bloqueó registrar tu solicitud pendiente en public.usuarios por falta de políticas RLS. El administrador debe ejecutar el SQL de permisos desde Gestión > Usuarios y Aprobaciones.',
      );
    }
  }

  throw new Error(
    'Usuario autenticado sin registro asociado en public.usuarios.',
  );
}

export async function fetchCareers(): Promise<Career[]> {
  if (!isSupabaseConfigured) {
    return mockFetchCareers();
  }
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('carreras')
    .select('*')
    .order('nombre', { ascending: true });

  if (error) {
    return mockFetchCareers();
  }

  return ((data ?? []) as CarreraRow[]).map((c) => ({
    id: c.id,
    code: c.codigo,
    name: c.nombre,
    faculty: c.facultad,
    planCode: c.plan_codigo,
    durationYears: c.duracion_anios,
    campus: c.sede,
  }));
}

export async function createCareerInDb(
  data: Omit<Career, 'id'>,
): Promise<Career> {
  if (!isSupabaseConfigured) {
    return mockCreateCareer(data);
  }
  const supabase = getSupabaseClient();
  const { data: row, error } = await supabase
    .from('carreras')
    .insert({
      codigo: data.code.trim().toUpperCase(),
      nombre: data.name.trim(),
      facultad: data.faculty.trim(),
      plan_codigo: data.planCode.trim(),
      duracion_anios: data.durationYears,
      sede: data.campus.trim(),
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Error al crear carrera: ${error.message}`);
  }
  const c = row as CarreraRow;
  return {
    id: c.id,
    code: c.codigo,
    name: c.nombre,
    faculty: c.facultad,
    planCode: c.plan_codigo,
    durationYears: c.duracion_anios,
    campus: c.sede,
  };
}

export async function updateCareerInDb(career: Career): Promise<Career> {
  if (!isSupabaseConfigured) {
    return mockUpdateCareer(career);
  }
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('carreras')
    .update({
      codigo: career.code.trim().toUpperCase(),
      nombre: career.name.trim(),
      facultad: career.faculty.trim(),
      plan_codigo: career.planCode.trim(),
      duracion_anios: career.durationYears,
      sede: career.campus.trim(),
    })
    .eq('id', career.id);

  if (error) {
    throw new Error(`Error al actualizar carrera: ${error.message}`);
  }
  return career;
}

export async function deleteCareerInDb(careerId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    mockDeleteCareer(careerId);
    return;
  }
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('carreras').delete().eq('id', careerId);
  if (error) {
    throw new Error(`Error al eliminar carrera: ${error.message}`);
  }
}

export async function fetchSubjectsWithCorrelatives(): Promise<Subject[]> {
  if (!isSupabaseConfigured) {
    return mockFetchSubjects();
  }
  const supabase = getSupabaseClient();

  const [materiasRes, correlativasRes] = await Promise.all([
    supabase
      .from('materias')
      .select('*')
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

export async function createSubjectInDb(subject: Subject): Promise<Subject> {
  if (!isSupabaseConfigured) {
    return mockCreateSubject(subject);
  }
  const supabase = getSupabaseClient();
  const code = subject.code.trim().toUpperCase();

  const baseSubject = {
    codigo: code,
    nombre: subject.name.trim(),
    anio: subject.year,
    regimen: subject.term,
    horas_semanales: subject.weeklyHours,
    creditos: subject.credits,
    es_optativa: Boolean(subject.isElective),
  };

  let { error } = await supabase.from('materias').insert({
    ...baseSubject,
    carrera: subject.career ?? DEFAULT_CAREER,
  });

  if (error && isMissingColumnError(error, 'carrera')) {
    const retry = await supabase.from('materias').insert(baseSubject);
    error = retry.error;
  }

  if (error) {
    throw new Error(`Error al crear asignatura: ${error.message}`);
  }

  const corrRows: {
    materia_codigo: string;
    correlativa_codigo: string;
    tipo_requisito: 'regular_cursar' | 'aprobada_cursar' | 'aprobada_final';
  }[] = [
    ...subject.reqRegularToEnroll.map((c) => ({
      materia_codigo: code,
      correlativa_codigo: c,
      tipo_requisito: 'regular_cursar' as const,
    })),
    ...subject.reqApprovedToEnroll.map((c) => ({
      materia_codigo: code,
      correlativa_codigo: c,
      tipo_requisito: 'aprobada_cursar' as const,
    })),
    ...subject.reqApprovedToPassFinal.map((c) => ({
      materia_codigo: code,
      correlativa_codigo: c,
      tipo_requisito: 'aprobada_final' as const,
    })),
  ];

  if (corrRows.length > 0) {
    const { error: corrErr } = await supabase.from('correlativas').insert(corrRows);
    if (corrErr) {
      throw new Error(
        `Asignatura creada, pero falló guardar correlativas: ${corrErr.message}`,
      );
    }
  }

  return { ...subject, code };
}

export async function updateSubjectInDb(subject: Subject): Promise<Subject> {
  if (!isSupabaseConfigured) {
    return mockUpdateSubject(subject);
  }
  const supabase = getSupabaseClient();
  const basePatch = {
    nombre: subject.name.trim(),
    anio: subject.year,
    regimen: subject.term,
    horas_semanales: subject.weeklyHours,
    creditos: subject.credits,
    es_optativa: Boolean(subject.isElective),
  };

  let { error } = await supabase
    .from('materias')
    .update({
      ...basePatch,
      carrera: subject.career ?? DEFAULT_CAREER,
    })
    .eq('codigo', subject.code);

  if (error && isMissingColumnError(error, 'carrera')) {
    const retry = await supabase
      .from('materias')
      .update(basePatch)
      .eq('codigo', subject.code);
    error = retry.error;
  }

  if (error) {
    throw new Error(`Error al actualizar asignatura: ${error.message}`);
  }

  const { error: delErr } = await supabase
    .from('correlativas')
    .delete()
    .eq('materia_codigo', subject.code);
  if (delErr) {
    throw new Error(
      `Error al actualizar correlativas previas: ${delErr.message}`,
    );
  }

  const corrRows = [
    ...subject.reqRegularToEnroll.map((c) => ({
      materia_codigo: subject.code,
      correlativa_codigo: c,
      tipo_requisito: 'regular_cursar' as const,
    })),
    ...subject.reqApprovedToEnroll.map((c) => ({
      materia_codigo: subject.code,
      correlativa_codigo: c,
      tipo_requisito: 'aprobada_cursar' as const,
    })),
    ...subject.reqApprovedToPassFinal.map((c) => ({
      materia_codigo: subject.code,
      correlativa_codigo: c,
      tipo_requisito: 'aprobada_final' as const,
    })),
  ];
  if (corrRows.length > 0) {
    const { error: corrErr } = await supabase
      .from('correlativas')
      .insert(corrRows);
    if (corrErr) {
      throw new Error(
        `Error al guardar nuevas correlativas: ${corrErr.message}`,
      );
    }
  }

  return subject;
}

export async function deleteSubjectInDb(code: string): Promise<void> {
  if (!isSupabaseConfigured) {
    mockDeleteSubject(code);
    return;
  }
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('materias').delete().eq('codigo', code);
  if (error) {
    throw new Error(`Error al eliminar asignatura: ${error.message}`);
  }
}

export async function importOfficialCgePlansInDb(): Promise<{
  careersCount: number;
  subjectsCount: number;
  correlativesCount: number;
}> {
  if (!isSupabaseConfigured) {
    return mockImportOfficialCgePlans();
  }
  const supabase = getSupabaseClient();

  // 1. Sincronizar carreras por código o nombre sin chocar con unique constraints
  const { data: existingCareersData, error: carReadErr } = await supabase
    .from('carreras')
    .select('id, codigo, nombre');

  if (carReadErr) {
    throw new Error(
      `No se pudo acceder a public.carreras (${carReadErr.message}). Ejecutá primero el SQL de actualización de esquema.`,
    );
  }

  const existingCareers = (existingCareersData ?? []) as {
    id: string;
    codigo: string;
    nombre: string;
  }[];

  for (const spec of CGE_CAREER_SPECS) {
    const match = existingCareers.find(
      (c) =>
        c.codigo.toUpperCase() === spec.code.toUpperCase() ||
        c.nombre.toLowerCase() === spec.name.toLowerCase(),
    );
    if (match) {
      const { error: updErr } = await supabase
        .from('carreras')
        .update({
          codigo: spec.code,
          nombre: spec.name,
          facultad: spec.faculty,
          plan_codigo: spec.planCode,
          duracion_anios: spec.durationYears,
          sede: spec.campus,
        })
        .eq('id', match.id);
      if (updErr) {
        throw new Error(`Error al actualizar carrera ${spec.code}: ${updErr.message}`);
      }
    } else {
      const { error: insErr } = await supabase.from('carreras').insert({
        codigo: spec.code,
        nombre: spec.name,
        facultad: spec.faculty,
        plan_codigo: spec.planCode,
        duracion_anios: spec.durationYears,
        sede: spec.campus,
      });
      if (insErr) {
        throw new Error(`Error al insertar carrera ${spec.code}: ${insErr.message}`);
      }
    }
  }

  // 2. Upsert de todas las asignaturas (PET, TSG, TSTA, TSMI)
  const subjectPayloadWithCareer = CGE_SUBJECTS.map((s) => ({
    codigo: s.code,
    nombre: s.name,
    carrera: s.career ?? DEFAULT_CAREER,
    anio: s.year,
    regimen: s.term,
    horas_semanales: s.weeklyHours,
    creditos: s.credits,
    es_optativa: Boolean(s.isElective),
  }));

  let { error: matErr } = await supabase
    .from('materias')
    .upsert(subjectPayloadWithCareer, { onConflict: 'codigo' });

  if (matErr && isMissingColumnError(matErr, 'carrera')) {
    const subjectPayloadBase = CGE_SUBJECTS.map((s) => ({
      codigo: s.code,
      nombre: s.name,
      anio: s.year,
      regimen: s.term,
      horas_semanales: s.weeklyHours,
      creditos: s.credits,
      es_optativa: Boolean(s.isElective),
    }));
    const retry = await supabase
      .from('materias')
      .upsert(subjectPayloadBase, { onConflict: 'codigo' });
    matErr = retry.error;
  }

  if (matErr) {
    throw new Error(`Error al cargar asignaturas CGE: ${matErr.message}`);
  }

  // 3. Reemplazar correlativas de las asignaturas CGE sincronizadas
  const cgeCodes = CGE_SUBJECTS.map((s) => s.code);
  const { error: delCorrErr } = await supabase
    .from('correlativas')
    .delete()
    .in('materia_codigo', cgeCodes);

  if (delCorrErr) {
    throw new Error(
      `Error al limpiar correlativas previas CGE: ${delCorrErr.message}`,
    );
  }

  const corrRows: {
    materia_codigo: string;
    correlativa_codigo: string;
    tipo_requisito: 'regular_cursar' | 'aprobada_cursar' | 'aprobada_final';
  }[] = [];

  for (const s of CGE_SUBJECTS) {
    for (const req of s.reqRegularToEnroll) {
      corrRows.push({
        materia_codigo: s.code,
        correlativa_codigo: req,
        tipo_requisito: 'regular_cursar',
      });
    }
    for (const req of s.reqApprovedToEnroll) {
      corrRows.push({
        materia_codigo: s.code,
        correlativa_codigo: req,
        tipo_requisito: 'aprobada_cursar',
      });
    }
    for (const req of s.reqApprovedToPassFinal) {
      corrRows.push({
        materia_codigo: s.code,
        correlativa_codigo: req,
        tipo_requisito: 'aprobada_final',
      });
    }
  }

  const BATCH_SIZE = 200;
  for (let i = 0; i < corrRows.length; i += BATCH_SIZE) {
    const batch = corrRows.slice(i, i + BATCH_SIZE);
    const { error: corrErr } = await supabase
      .from('correlativas')
      .upsert(batch, {
        onConflict: 'materia_codigo,correlativa_codigo,tipo_requisito',
        ignoreDuplicates: true,
      });
    if (corrErr) {
      throw new Error(
        `Error al cargar correlativas CGE: ${corrErr.message}`,
      );
    }
  }

  try {
    await generateBaseOfferInDb(CGE_SUBJECTS);
  } catch {
    // Si oferta_academica tiene restricciones previas, la carga de planes igualmente finalizó
  }

  return {
    careersCount: CGE_CAREER_SPECS.length,
    subjectsCount: CGE_SUBJECTS.length,
    correlativesCount: corrRows.length,
  };
}

export async function generateBaseOfferInDb(
  targetSubjects: Subject[],
  careerFilter?: string,
): Promise<{ commissionsCreated: number; examTablesCreated: number }> {
  if (!isSupabaseConfigured) {
    return mockGenerateBaseOffer(careerFilter);
  }
  const supabase = getSupabaseClient();
  const scoped = targetSubjects.filter(
    (s) => !careerFilter || careerFilter === 'TODAS' || s.career === careerFilter,
  );
  if (scoped.length === 0) {
    return { commissionsCreated: 0, examTablesCreated: 0 };
  }

  const { data: existingRows, error: readErr } = await supabase
    .from('oferta_academica')
    .select('materia_codigo, tipo');

  if (readErr) {
    throw new Error(
      `No se pudo leer oferta_academica: ${readErr.message}`,
    );
  }

  const existingCommissions = new Set<string>();
  const existingExams = new Set<string>();
  for (const r of (existingRows ?? []) as {
    materia_codigo: string;
    tipo: 'cursada' | 'examen_final';
  }[]) {
    if (r.tipo === 'cursada') existingCommissions.add(r.materia_codigo);
    if (r.tipo === 'examen_final') existingExams.add(r.materia_codigo);
  }

  const toInsertWithCareer: Record<string, unknown>[] = [];
  const toInsertBase: Record<string, unknown>[] = [];
  let commissionsCreated = 0;
  let examTablesCreated = 0;

  scoped.forEach((sub, idx) => {
    if (!existingCommissions.has(sub.code)) {
      const shift = sub.year === 1 ? 'Mañana' : sub.year === 2 ? 'Tarde' : 'Noche';
      const schedule =
        shift === 'Mañana'
          ? 'Lun y Mié 08:30–11:30'
          : shift === 'Tarde'
          ? 'Mar y Jue 14:00–17:00'
          : 'Vie 18:30–21:30';
      const base = {
        tipo: 'cursada',
        materia_codigo: sub.code,
        codigo_comision_o_llamado: `COM-${sub.code}`,
        turno: shift,
        horario_o_hora: schedule,
        docente_o_tribunal: 'Cuerpo Docente Titular',
        aula: `Sede Central · Aula ${100 + sub.year}`,
        cupo_maximo: 40,
        cupo_ocupado: 0,
        periodo: 'Ciclo Lectivo 2026',
        condiciones_permitidas: ['Regular', 'Libre'],
      };
      toInsertBase.push(base);
      toInsertWithCareer.push({ ...base, carrera: sub.career ?? DEFAULT_CAREER });
      existingCommissions.add(sub.code);
      commissionsCreated += 1;
    }

    if (!existingExams.has(sub.code)) {
      const day = String(10 + (idx % 12)).padStart(2, '0');
      const base = {
        tipo: 'examen_final',
        materia_codigo: sub.code,
        codigo_comision_o_llamado: '1° Llamado',
        horario_o_hora: sub.year <= 2 ? '14:00 hs' : '18:00 hs',
        fecha_examen: `2026-12-${day}`,
        docente_o_tribunal: 'Tribunal Evaluador Titular',
        aula: `Sede Central · Aula ${200 + sub.year}`,
        cupo_maximo: 45,
        cupo_ocupado: 0,
        periodo: 'Turno Noviembre / Diciembre 2026',
        condiciones_permitidas: ['Regular', 'Libre'],
      };
      toInsertBase.push(base);
      toInsertWithCareer.push({ ...base, carrera: sub.career ?? DEFAULT_CAREER });
      existingExams.add(sub.code);
      examTablesCreated += 1;
    }
  });

  if (toInsertWithCareer.length === 0) {
    return { commissionsCreated: 0, examTablesCreated: 0 };
  }

  let useBaseOnly = false;
  const BATCH = 100;
  for (let i = 0; i < toInsertWithCareer.length; i += BATCH) {
    const chunk = (useBaseOnly ? toInsertBase : toInsertWithCareer).slice(
      i,
      i + BATCH,
    );
    let { error } = await supabase.from('oferta_academica').insert(chunk);
    if (error && !useBaseOnly && isMissingColumnError(error, 'carrera')) {
      useBaseOnly = true;
      const retry = await supabase
        .from('oferta_academica')
        .insert(toInsertBase.slice(i, i + BATCH));
      error = retry.error;
    }
    if (error) {
      throw new Error(`Error al publicar oferta académica base: ${error.message}`);
    }
  }

  return { commissionsCreated, examTablesCreated };
}

export async function fetchAcademicOffer(): Promise<{
  commissions: Commission[];
  examTables: ExamTable[];
}> {
  if (!isSupabaseConfigured) {
    return mockFetchOffer();
  }
  const supabase = getSupabaseClient();
  let { data, error } = await supabase
    .from('oferta_academica')
    .select('*, materias(nombre, carrera)')
    .order('materia_codigo', { ascending: true });

  if (error && isMissingColumnError(error, 'carrera')) {
    const retry = await supabase
      .from('oferta_academica')
      .select('*, materias(nombre)')
      .order('materia_codigo', { ascending: true });
    data = retry.data;
    error = retry.error;
  }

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
  if (!isSupabaseConfigured) {
    return mockFetchStudentData(usuarioId);
  }
  const supabase = getSupabaseClient();
  let { data, error } = await supabase
    .from('inscripciones')
    .select(
      'id, usuario_id, oferta_id, materia_codigo, acta_id, tipo, condicion, codigo_comprobante, estado, nota, libro_folio, fecha_inscripcion, materias(nombre), oferta_academica(codigo_comision_o_llamado, docente_o_tribunal, periodo), actas(id, codigo_acta, libro_folio, fecha, estado)',
    )
    .eq('usuario_id', usuarioId)
    .neq('estado', 'Dada de baja')
    .order('fecha_inscripcion', { ascending: false });

  if (error && isMissingColumnError(error)) {
    const retry = await supabase
      .from('inscripciones')
      .select(
        'id, usuario_id, oferta_id, materia_codigo, tipo, condicion, codigo_comprobante, estado, nota, fecha_inscripcion, materias(nombre), oferta_academica(codigo_comision_o_llamado, docente_o_tribunal, periodo)',
      )
      .eq('usuario_id', usuarioId)
      .neq('estado', 'Dada de baja')
      .order('fecha_inscripcion', { ascending: false });
    data = retry.data as typeof data;
    error = retry.error;
  }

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
  if (!isSupabaseConfigured) {
    return mockEnrollInOferta(params);
  }
  const supabase = getSupabaseClient();
  const receiptCode = generateVerificationCode(
    params.tipo === 'cursada' ? 'GUAR' : 'EXA',
  );
  const estado = params.tipo === 'cursada' ? 'Activa' : 'Inscripto';

  const activeStates =
    params.tipo === 'cursada' ? ['Activa', 'Cursando'] : ['Inscripto', 'Activa'];
  const { data: dupCheck } = await supabase
    .from('inscripciones')
    .select('id')
    .eq('usuario_id', params.usuarioId)
    .eq('materia_codigo', params.subjectCode)
    .eq('tipo', params.tipo)
    .in('estado', activeStates)
    .limit(1);

  if (dupCheck && dupCheck.length > 0) {
    throw new Error(
      params.tipo === 'cursada'
        ? `Ya registrás una inscripción activa a cursada en ${params.subjectCode}.`
        : `Ya estás inscripto a una mesa de examen vigente en ${params.subjectCode}.`,
    );
  }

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
    if (isRlsOrPermissionError(error)) {
      throw new Error(
        'Supabase bloqueó el alta en la tabla inscripciones por políticas RLS. El administrador debe ejecutar el SQL de permisos desde Gestión > Usuarios y Aprobaciones.',
      );
    }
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
  if (!isSupabaseConfigured) {
    mockDropInscripcion(params);
    return;
  }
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

export async function fetchManagementActas(
  profile: StudentProfile,
): Promise<AcademicActa[]> {
  if (!isSupabaseConfigured) {
    return mockFetchActas();
  }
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

  let [ofertaRes, actasRes, inscripcionesRes] = await Promise.all([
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

  if (ofertaRes.error && isMissingColumnError(ofertaRes.error, 'carrera')) {
    let fallbackQuery = supabase
      .from('oferta_academica')
      .select('*, materias(nombre)')
      .order('materia_codigo', { ascending: true });
    if (profile.rol === 'docente') {
      const { data: assigned } = await supabase
        .from('oferta_academica')
        .select('id')
        .or(
          `docente_id.eq.${profile.id},docente_o_tribunal.ilike.%${profile.fullName}%`,
        );
      if (assigned && assigned.length > 0) {
        fallbackQuery = fallbackQuery.in(
          'id',
          assigned.map((a) => a.id as string),
        );
      }
    }
    ofertaRes = (await fallbackQuery) as typeof ofertaRes;
  }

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
  if (!isSupabaseConfigured) {
    mockUpdateActaRow(inscripcionId, patch);
    return;
  }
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
  if (!isSupabaseConfigured) {
    return mockCloseActa(params.acta);
  }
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

export async function reopenActaInDb(acta: AcademicActa): Promise<void> {
  if (!isSupabaseConfigured) {
    mockReopenActa(acta);
    return;
  }
  if (!acta.actaId) return;
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('actas')
    .update({ estado: 'Abierta' })
    .eq('id', acta.actaId);

  if (error) {
    throw new Error(`Error al reabrir el acta: ${error.message}`);
  }
}

export async function createCommissionInDb(
  comData: Omit<Commission, 'id' | 'enrolledCount'>,
): Promise<Commission> {
  if (!isSupabaseConfigured) {
    return mockCreateCommission(comData);
  }
  const supabase = getSupabaseClient();
  const baseCommission = {
    tipo: 'cursada' as const,
    materia_codigo: comData.subjectCode,
    codigo_comision_o_llamado: comData.code,
    turno: comData.shift,
    horario_o_hora: comData.schedule,
    docente_id: comData.professorId ?? null,
    docente_o_tribunal: comData.professor,
    aula: comData.buildingRoom,
    cupo_maximo: comData.maxCapacity,
    cupo_ocupado: 0,
    periodo: comData.period,
  };

  let { data, error } = await supabase
    .from('oferta_academica')
    .insert({
      ...baseCommission,
      carrera: comData.career ?? DEFAULT_CAREER,
    })
    .select('*')
    .single();

  if (error && isMissingColumnError(error, 'carrera')) {
    const retry = await supabase
      .from('oferta_academica')
      .insert(baseCommission)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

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

export async function deleteCommissionInDb(commissionId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    mockDeleteCommission(commissionId);
    return;
  }
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('oferta_academica')
    .delete()
    .eq('id', commissionId);
  if (error) {
    throw new Error(`Error al eliminar comisión: ${error.message}`);
  }
}

export async function createExamTableInDb(
  tableData: Omit<ExamTable, 'id' | 'enrolledCount'>,
): Promise<ExamTable> {
  if (!isSupabaseConfigured) {
    return mockCreateExamTable(tableData);
  }
  const supabase = getSupabaseClient();
  const baseExam = {
    tipo: 'examen_final' as const,
    materia_codigo: tableData.subjectCode,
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
  };

  let { data, error } = await supabase
    .from('oferta_academica')
    .insert({
      ...baseExam,
      carrera: tableData.career ?? DEFAULT_CAREER,
    })
    .select('*')
    .single();

  if (error && isMissingColumnError(error, 'carrera')) {
    const retry = await supabase
      .from('oferta_academica')
      .insert(baseExam)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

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

export async function deleteExamTableInDb(examTableId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    mockDeleteExamTable(examTableId);
    return;
  }
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('oferta_academica')
    .delete()
    .eq('id', examTableId);
  if (error) {
    throw new Error(`Error al eliminar mesa de examen: ${error.message}`);
  }
}

export async function fetchAllCampusUsers(): Promise<CampusStudentSummary[]> {
  if (!isSupabaseConfigured) {
    return mockFetchAllUsers();
  }
  const supabase = getSupabaseClient();
  const [usersRes, insRes] = await Promise.all([
    supabase.from('usuarios').select('*'),
    supabase.from('inscripciones').select('usuario_id, estado, nota'),
  ]);

  if (usersRes.error) {
    throw new Error(
      `Error al cargar padrón de usuarios: ${usersRes.error.message}`,
    );
  }

  const users = ([...(usersRes.data ?? [])] as UsuarioRow[]).sort((a, b) => {
    const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
    const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
    return tb - ta;
  });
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
      email: u.email,
      phone: u.telefono ?? '—',
      rol: u.rol,
      approvalStatus: deriveApprovalStatus(u),
      career: u.carrera ?? DEFAULT_CAREER,
      cohort: u.cohorte ?? 2026,
      campus: u.sede ?? 'Campus Central',
      regularity: u.regularidad ?? 'Regular Activo',
      approvedCount: approvedGrades.length,
      average: Number(avg.toFixed(2)),
      createdAt: u.created_at ?? undefined,
    };
  });
}

export async function updateUserApprovalStatusInDb(
  userId: string,
  status: AccountApprovalStatus,
  rol: UserRole,
  currentLegajo?: string,
): Promise<void> {
  if (!isSupabaseConfigured) {
    mockUpdateUserApprovalStatus(userId, status);
    return;
  }
  const supabase = getSupabaseClient();
  const needsLegajo =
    status === 'aprobado' && (!currentLegajo || currentLegajo.startsWith('PEND'));
  const num = Math.floor(1000 + Math.random() * 8999);
  const nextLegajo = needsLegajo
    ? rol === 'docente'
      ? `DOC-${num}`
      : rol === 'admin'
      ? `ADM-${num}`
      : `ALU-2026-${num}`
    : currentLegajo;

  const nextRegularity =
    status === 'aprobado'
      ? rol === 'docente'
        ? 'Docente Activo'
        : rol === 'admin'
        ? 'Administrador General'
        : 'Regular Activo'
      : status === 'rechazado'
      ? 'Acceso Rechazado'
      : 'Pendiente de Aprobación';

  const basePatch = {
    legajo: nextLegajo,
    regularidad: nextRegularity,
  };

  let { data, error } = await supabase
    .from('usuarios')
    .update({
      ...basePatch,
      estado_aprobacion: status,
    })
    .eq('id', userId)
    .select('id');

  if (error && isMissingColumnError(error, 'estado_aprobacion')) {
    const retry = await supabase
      .from('usuarios')
      .update(basePatch)
      .eq('id', userId)
      .select('id');
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    throw new Error(`Error al actualizar aprobación: ${error.message}`);
  }
  if (!data || data.length === 0) {
    throw new Error(
      'No se pudo actualizar el usuario en Supabase (0 filas modificadas por políticas RLS). Ejecutá el SQL de permisos en tu base de Supabase.',
    );
  }
}

export async function adminCreateUserInDb(
  payload: AdminCreateUserPayload,
): Promise<CampusStudentSummary> {
  if (!isSupabaseConfigured) {
    return mockAdminCreateUser(payload);
  }
  const supabase = getSupabaseClient();
  const cleanEmail = payload.email.trim().toLowerCase();
  const num = Math.floor(1000 + Math.random() * 8999);
  const legajo =
    payload.legajo?.trim() ||
    (payload.rol === 'docente'
      ? `DOC-${num}`
      : payload.rol === 'admin'
      ? `ADM-${num}`
      : `ALU-2026-${num}`);

  // Creamos también la credencial en Supabase Auth sin cerrar la sesión del admin
  let authUserId: string | undefined;
  try {
    const tempClient = createEphemeralSupabaseClient();
    const { data: authData } = await tempClient.auth.signUp({
      email: cleanEmail,
      password: payload.password?.trim() || 'campus123',
      options: {
        data: {
          nombre_completo: payload.fullName.trim(),
          rol: payload.rol,
        },
      },
    });
    if (authData.user?.id) {
      authUserId = authData.user.id;
    }
  } catch {
    // Si Auth ya tiene el correo o rechaza signUp, continuamos intentando insertar en public.usuarios
  }

  const baseRow: Record<string, unknown> = {
    ...(authUserId ? { id: authUserId } : {}),
    email: cleanEmail,
    nombre_completo: payload.fullName.trim(),
    dni: payload.dni.trim(),
    telefono: payload.phone?.trim() || null,
    legajo,
    rol: payload.rol,
    carrera: payload.career,
    facultad: payload.faculty?.trim() || FACULTY_NAME,
    plan_codigo:
      payload.planCode?.trim() ||
      (payload.rol === 'docente'
        ? 'Cuerpo Docente Titular'
        : payload.rol === 'admin'
        ? 'Dirección de Alumnos y Bedelía'
        : 'Plan 2023 · Res. CS 412/22'),
    cohorte: payload.cohort ?? new Date().getFullYear(),
    sede: payload.campus?.trim() || 'Campus Central',
    regularidad:
      payload.regularityStatus?.trim() ||
      (payload.rol === 'docente'
        ? 'Docente Activo'
        : payload.rol === 'admin'
        ? 'Administrador General'
        : 'Regular Activo'),
  };

  let { data, error } = await supabase
    .from('usuarios')
    .insert({
      ...baseRow,
      estado_aprobacion: payload.approvalStatus ?? 'aprobado',
    })
    .select('*')
    .single();

  if (error && isMissingColumnError(error, 'estado_aprobacion')) {
    const retry = await supabase
      .from('usuarios')
      .insert(baseRow)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error && error.code === '23505') {
    // Si el trigger on_auth_user_created ya insertó la fila como pendiente, la actualizamos con los datos aprobados
    const { id: _omitId, ...updateFields } = baseRow;
    let upd = await supabase
      .from('usuarios')
      .update({
        ...updateFields,
        estado_aprobacion: payload.approvalStatus ?? 'aprobado',
      })
      .ilike('email', cleanEmail)
      .select('*')
      .single();

    if (upd.error && isMissingColumnError(upd.error, 'estado_aprobacion')) {
      upd = await supabase
        .from('usuarios')
        .update(updateFields)
        .ilike('email', cleanEmail)
        .select('*')
        .single();
    }
    data = upd.data;
    error = upd.error;
  }

  if (error) {
    throw new Error(`Error al crear usuario: ${error.message}`);
  }

  const u = data as UsuarioRow;
  return {
    id: u.id,
    legajo: u.legajo ?? legajo,
    fullName: u.nombre_completo,
    dni: u.dni ?? '—',
    email: u.email,
    phone: u.telefono ?? '—',
    rol: u.rol,
    approvalStatus: deriveApprovalStatus(u),
    career: u.carrera ?? DEFAULT_CAREER,
    cohort: u.cohorte ?? 2026,
    campus: u.sede ?? 'Campus Central',
    regularity: u.regularidad ?? 'Regular Activo',
    approvedCount: 0,
    average: 0,
    createdAt: u.created_at ?? undefined,
  };
}

export async function adminUpdateUserInDb(
  userId: string,
  patch: Partial<CampusStudentSummary>,
): Promise<void> {
  if (!isSupabaseConfigured) {
    mockAdminUpdateUser(userId, patch);
    return;
  }
  const supabase = getSupabaseClient();
  const basePayload: Record<string, unknown> = {};
  if (patch.fullName !== undefined) basePayload.nombre_completo = patch.fullName;
  if (patch.dni !== undefined) basePayload.dni = patch.dni;
  if (patch.email !== undefined) basePayload.email = patch.email;
  if (patch.phone !== undefined) basePayload.telefono = patch.phone;
  if (patch.legajo !== undefined) basePayload.legajo = patch.legajo;
  if (patch.rol !== undefined) basePayload.rol = patch.rol;
  if (patch.career !== undefined) basePayload.carrera = patch.career;
  if (patch.cohort !== undefined) basePayload.cohorte = patch.cohort;
  if (patch.campus !== undefined) basePayload.sede = patch.campus;

  if (patch.regularity !== undefined) {
    basePayload.regularidad = patch.regularity;
  } else if (patch.approvalStatus === 'pendiente') {
    basePayload.regularidad = 'Pendiente de Aprobación';
  } else if (patch.approvalStatus === 'rechazado') {
    basePayload.regularidad = 'Acceso Rechazado';
  }

  const fullPayload =
    patch.approvalStatus !== undefined
      ? { ...basePayload, estado_aprobacion: patch.approvalStatus }
      : basePayload;

  let { data, error } = await supabase
    .from('usuarios')
    .update(fullPayload)
    .eq('id', userId)
    .select('id');

  if (error && isMissingColumnError(error, 'estado_aprobacion')) {
    const retry = await supabase
      .from('usuarios')
      .update(basePayload)
      .eq('id', userId)
      .select('id');
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    throw new Error(`Error al actualizar usuario: ${error.message}`);
  }
  if (!data || data.length === 0) {
    throw new Error(
      'No se pudo actualizar el usuario en Supabase (0 filas modificadas por políticas RLS). Ejecutá el SQL de permisos en tu base de Supabase.',
    );
  }
}

export async function adminDeleteUserInDb(userId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    mockAdminDeleteUser(userId);
    return;
  }
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('usuarios')
    .delete()
    .eq('id', userId)
    .select('id');
  if (error) {
    throw new Error(`Error al eliminar usuario: ${error.message}`);
  }
  if (!data || data.length === 0) {
    throw new Error(
      'No se pudo eliminar el usuario en Supabase (0 filas afectadas por políticas RLS).',
    );
  }
}

export async function fetchUserCertificates(
  usuarioId: string,
): Promise<CertificateRequest[]> {
  if (!isSupabaseConfigured) {
    return mockFetchCertificates(usuarioId);
  }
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
  if (!isSupabaseConfigured) {
    return mockCreateCertificate(params);
  }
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