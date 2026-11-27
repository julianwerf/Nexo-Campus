-- Esquema SQL para Nexo Campus en Supabase (PostgreSQL)
-- Ejecutá este script en el SQL Editor de tu proyecto Supabase.

create extension if not exists "pgcrypto";

-- 0. Carreras / Propuestas formativas
create table if not exists public.carreras (
  id uuid primary key default gen_random_uuid(),
  codigo text unique not null,
  nombre text unique not null,
  facultad text not null default 'Facultad de Ingeniería y Ciencias Exactas',
  plan_codigo text not null default 'Plan 2023 · Res. CS 412/22',
  duracion_anios integer not null default 5 check (duracion_anios between 1 and 7),
  sede text not null default 'Campus Central',
  created_at timestamptz default now()
);

-- 1. Tabla de usuarios (id puede coincidir con auth.users.id o generarse en alta administrativa)
create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  nombre_completo text not null,
  dni text,
  legajo text unique,
  rol text not null check (rol in ('alumno', 'docente', 'admin')),
  estado_aprobacion text not null default 'aprobado' check (estado_aprobacion in ('pendiente', 'aprobado', 'rechazado')),
  carrera text default 'Ingeniería en Sistemas de Información',
  facultad text default 'Facultad de Ingeniería y Ciencias Exactas',
  plan_codigo text default 'Plan 2023 · Res. CS 412/22',
  cohorte integer default 2024,
  sede text default 'Campus Central',
  telefono text,
  regularidad text default 'Regular Activo',
  avatar_url text,
  created_at timestamptz default now()
);

-- 2. Materias del plan de estudios
create table if not exists public.materias (
  codigo text primary key,
  nombre text not null,
  carrera text default 'Ingeniería en Sistemas de Información',
  anio integer not null check (anio between 1 and 7),
  regimen text not null check (regimen in ('1° Cuatrimestre', '2° Cuatrimestre', 'Anual')),
  horas_semanales integer not null default 4,
  creditos integer not null default 6,
  es_optativa boolean default false
);

-- 3. Correlatividades entre materias
create table if not exists public.correlativas (
  id uuid primary key default gen_random_uuid(),
  materia_codigo text not null references public.materias(codigo) on delete cascade,
  correlativa_codigo text not null references public.materias(codigo) on delete cascade,
  tipo_requisito text not null check (tipo_requisito in ('regular_cursar', 'aprobada_cursar', 'aprobada_final')),
  unique (materia_codigo, correlativa_codigo, tipo_requisito)
);

-- 4. Oferta académica (comisiones de cursada y mesas de examen final)
create table if not exists public.oferta_academica (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('cursada', 'examen_final')),
  materia_codigo text not null references public.materias(codigo) on delete cascade,
  carrera text default 'Ingeniería en Sistemas de Información',
  codigo_comision_o_llamado text not null,
  turno text,
  horario_o_hora text not null,
  fecha_examen date,
  docente_id uuid references public.usuarios(id) on delete set null,
  docente_o_tribunal text not null,
  aula text not null,
  cupo_maximo integer not null default 40,
  cupo_ocupado integer not null default 0,
  periodo text not null,
  condiciones_permitidas text[] default array['Regular', 'Libre'],
  created_at timestamptz default now()
);

-- 5. Actas de cursada y examen final
create table if not exists public.actas (
  id uuid primary key default gen_random_uuid(),
  codigo_acta text unique not null,
  tipo text not null check (tipo in ('Cursada', 'Examen Final')),
  oferta_id uuid not null references public.oferta_academica(id) on delete cascade,
  materia_codigo text not null references public.materias(codigo) on delete cascade,
  docente_id uuid references public.usuarios(id) on delete set null,
  periodo text not null,
  fecha date not null default current_date,
  libro_folio text,
  estado text not null default 'Abierta' check (estado in ('Abierta', 'Cerrada')),
  created_at timestamptz default now()
);

-- 6. Inscripciones de alumnos (cursadas, finales, notas y estados del historial)
create table if not exists public.inscripciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  oferta_id uuid not null references public.oferta_academica(id) on delete cascade,
  materia_codigo text not null references public.materias(codigo) on delete cascade,
  acta_id uuid references public.actas(id) on delete set null,
  tipo text not null check (tipo in ('cursada', 'examen_final')),
  condicion text not null default 'Cursando' check (condicion in ('Cursando', 'Regular', 'Libre')),
  codigo_comprobante text not null,
  estado text not null default 'Activa' check (
    estado in (
      'Activa',
      'Inscripto',
      'Cursando',
      'Regularizada',
      'Aprobada',
      'Promoción',
      'Desaprobada',
      'Equivalencia',
      'Libre',
      'Ausente',
      'Dada de baja'
    )
  ),
  nota integer check (nota is null or (nota between 1 and 10)),
  libro_folio text,
  fecha_inscripcion timestamptz default now()
);

-- 7. Certificados digitales emitidos
create table if not exists public.certificados (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  tipo text not null,
  fecha_solicitud timestamptz default now(),
  codigo_verificacion text not null,
  folio text not null,
  destinatario text not null,
  estado text not null default 'Emitido'
);

-- 1b. Migración segura para bases ya existentes creadas con una versión previa
alter table public.usuarios drop constraint if exists usuarios_id_fkey;
alter table public.usuarios alter column id set default gen_random_uuid();
alter table public.usuarios alter column dni drop not null;
alter table public.usuarios alter column legajo drop not null;
alter table public.usuarios add column if not exists estado_aprobacion text not null default 'aprobado';
alter table public.materias add column if not exists carrera text default 'Ingeniería en Sistemas de Información';
alter table public.oferta_academica add column if not exists carrera text default 'Ingeniería en Sistemas de Información';

-- Habilitar Row Level Security (RLS)
alter table public.carreras enable row level security;
alter table public.usuarios enable row level security;
alter table public.materias enable row level security;
alter table public.correlativas enable row level security;
alter table public.oferta_academica enable row level security;
alter table public.actas enable row level security;
alter table public.inscripciones enable row level security;
alter table public.certificados enable row level security;

drop policy if exists "Lectura publica carreras para registro" on public.carreras;
create policy "Lectura publica carreras para registro"
  on public.carreras for select to anon, authenticated using (true);

drop policy if exists "Gestión carreras autenticada" on public.carreras;
create policy "Gestión carreras autenticada"
  on public.carreras for all to authenticated using (true) with check (true);

drop policy if exists "Lectura usuarios autenticados" on public.usuarios;
drop policy if exists "Gestión usuarios autenticados y registro" on public.usuarios;
create policy "Gestión usuarios autenticados y registro"
  on public.usuarios for all to authenticated using (true) with check (true);

drop policy if exists "Registro inicial usuario" on public.usuarios;
create policy "Registro inicial usuario"
  on public.usuarios for insert to anon with check (rol in ('alumno', 'docente'));

drop policy if exists "Lectura materias autenticadas" on public.materias;
drop policy if exists "Gestión materias autenticadas" on public.materias;
create policy "Gestión materias autenticadas"
  on public.materias for all to authenticated using (true) with check (true);

drop policy if exists "Lectura correlativas autenticadas" on public.correlativas;
drop policy if exists "Gestión correlativas autenticadas" on public.correlativas;
create policy "Gestión correlativas autenticadas"
  on public.correlativas for all to authenticated using (true) with check (true);

drop policy if exists "Lectura y gestión oferta autenticada" on public.oferta_academica;
create policy "Lectura y gestión oferta autenticada"
  on public.oferta_academica for all to authenticated using (true) with check (true);

drop policy if exists "Gestión de actas autenticada" on public.actas;
create policy "Gestión de actas autenticada"
  on public.actas for all to authenticated using (true) with check (true);

drop policy if exists "Gestión de inscripciones autenticada" on public.inscripciones;
create policy "Gestión de inscripciones autenticada"
  on public.inscripciones for all to authenticated using (true) with check (true);

drop policy if exists "Gestión de certificados autenticada" on public.certificados;
create policy "Gestión de certificados autenticada"
  on public.certificados for all to authenticated using (true) with check (true);

-- 8. Trigger automático: cada nuevo usuario en Auth crea su solicitud pendiente en public.usuarios
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_name text;
begin
  v_role := coalesce(nullif(new.raw_user_meta_data->>'rol', ''), 'alumno');
  if v_role not in ('alumno', 'docente', 'admin') then
    v_role := 'alumno';
  end if;

  v_name := coalesce(
    nullif(new.raw_user_meta_data->>'nombre_completo', ''),
    split_part(coalesce(new.email, 'usuario'), '@', 1)
  );

  if not exists (
    select 1 from public.usuarios
    where id = new.id or lower(email) = lower(coalesce(new.email, ''))
  ) then
    insert into public.usuarios (
      id,
      email,
      nombre_completo,
      dni,
      telefono,
      legajo,
      rol,
      estado_aprobacion,
      carrera,
      sede,
      regularidad
    )
    values (
      new.id,
      lower(new.email),
      v_name,
      coalesce(nullif(new.raw_user_meta_data->>'dni', ''), 'PEND-' || substr(replace(new.id::text, '-', ''), 1, 6)),
      nullif(new.raw_user_meta_data->>'telefono', ''),
      case
        when v_role = 'admin' then 'ADM-' || substr(replace(new.id::text, '-', ''), 1, 4)
        else 'PEND-' || substr(replace(new.id::text, '-', ''), 1, 4)
      end,
      v_role,
      case when v_role = 'admin' then 'aprobado' else 'pendiente' end,
      coalesce(nullif(new.raw_user_meta_data->>'carrera', ''), 'Ingeniería en Sistemas de Información'),
      coalesce(nullif(new.raw_user_meta_data->>'sede', ''), 'Campus Central'),
      case when v_role = 'admin' then 'Administrador General' else 'Pendiente de Aprobación' end
    );
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

-- 9. Sincronizar usuarios existentes en Auth que aún no tengan fila en public.usuarios
insert into public.usuarios (
  id,
  email,
  nombre_completo,
  dni,
  legajo,
  rol,
  estado_aprobacion,
  regularidad
)
select
  au.id,
  lower(au.email),
  coalesce(
    nullif(au.raw_user_meta_data->>'nombre_completo', ''),
    split_part(au.email, '@', 1)
  ),
  coalesce(
    nullif(au.raw_user_meta_data->>'dni', ''),
    'PEND-' || substr(replace(au.id::text, '-', ''), 1, 6)
  ),
  'PEND-' || substr(replace(au.id::text, '-', ''), 1, 4),
  case
    when (au.raw_user_meta_data->>'rol') in ('alumno', 'docente', 'admin')
      then (au.raw_user_meta_data->>'rol')
    else 'alumno'
  end,
  'pendiente',
  'Pendiente de Aprobación'
from auth.users au
where au.email is not null
  and not exists (
    select 1 from public.usuarios pu
    where pu.id = au.id or lower(pu.email) = lower(au.email)
  );

-- 10. Carreras base por defecto (idempotente)
insert into public.carreras (codigo, nombre, facultad, plan_codigo, duracion_anios, sede)
values
  (
    'ISI-2023',
    'Ingeniería en Sistemas de Información',
    'Facultad de Ingeniería y Ciencias Exactas',
    'Plan 2023 · Res. CS 412/22',
    5,
    'Campus Central'
  ),
  (
    'PET-1418-17',
    'Profesorado de Educación Tecnológica',
    'Instituto de Formación Docente · CGE Entre Ríos',
    'Res. N° 1418/17 CGE',
    4,
    'Sede Central'
  ),
  (
    'TSG-0905',
    'Tecnicatura Superior en Gastronomía',
    'Educación Superior Técnico Profesional · CGE Entre Ríos',
    'Res. N° 0905 CGE',
    3,
    'Sede Central'
  ),
  (
    'TSTA-1098',
    'Tecnicatura Superior en Tecnología de los Alimentos',
    'Educación Superior Técnico Profesional · CGE Entre Ríos',
    'Res. N° 1098 CGE',
    3,
    'Sede Central'
  ),
  (
    'TSMI-2015',
    'Tecnicatura Superior en Mantenimiento Industrial',
    'Educación Superior Técnico Profesional · CGE Entre Ríos',
    'Res. N° 1096/15 CGE · Res. N° 0196 CGE',
    3,
    'Sede Norte'
  )
on conflict do nothing;
