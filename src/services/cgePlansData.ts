import { Career, Subject, TermType } from '../types/academic';

export const CGE_CAREER_SPECS: Omit<Career, 'id'>[] = [
  {
    code: 'PET-1418-17',
    name: 'Profesorado de Educación Tecnológica',
    faculty: 'Instituto de Formación Docente · CGE Entre Ríos',
    planCode: 'Res. N° 1418/17 CGE',
    durationYears: 4,
    campus: 'Sede Central',
  },
  {
    code: 'TSG-0905',
    name: 'Tecnicatura Superior en Gastronomía',
    faculty: 'Educación Superior Técnico Profesional · CGE Entre Ríos',
    planCode: 'Res. N° 0905 CGE',
    durationYears: 3,
    campus: 'Sede Central',
  },
  {
    code: 'TSTA-1098',
    name: 'Tecnicatura Superior en Tecnología de los Alimentos',
    faculty: 'Educación Superior Técnico Profesional · CGE Entre Ríos',
    planCode: 'Res. N° 1098 CGE',
    durationYears: 3,
    campus: 'Sede Central',
  },
  {
    code: 'TSMI-2015',
    name: 'Tecnicatura Superior en Mantenimiento Industrial',
    faculty: 'Educación Superior Técnico Profesional · CGE Entre Ríos',
    planCode: 'Res. N° 1096/15 CGE · Res. N° 0196 CGE',
    durationYears: 3,
    campus: 'Sede Norte',
  },
];

function makeSubject(
  code: string,
  name: string,
  career: string,
  year: number,
  term: TermType,
  weeklyHours: number,
  credits: number,
  reqRegularToEnroll: string[] = [],
  reqApprovedToEnroll: string[] = [],
  reqApprovedToPassFinal: string[] = [],
): Subject {
  return {
    code,
    name,
    career,
    year,
    term,
    weeklyHours,
    credits,
    isElective: false,
    reqRegularToEnroll,
    reqApprovedToEnroll,
    reqApprovedToPassFinal,
  };
}

const PET_CAREER = 'Profesorado de Educación Tecnológica';
const TSG_CAREER = 'Tecnicatura Superior en Gastronomía';
const TSTA_CAREER = 'Tecnicatura Superior en Tecnología de los Alimentos';
const TSMI_CAREER = 'Tecnicatura Superior en Mantenimiento Industrial';

const PET_1_TO_3_CODES = [
  'PET-101',
  'PET-102',
  'PET-103',
  'PET-104',
  'PET-105',
  'PET-106',
  'PET-107',
  'PET-108',
  'PET-201',
  'PET-202',
  'PET-203',
  'PET-204',
  'PET-205',
  'PET-206',
  'PET-207',
  'PET-208',
  'PET-209',
  'PET-210',
  'PET-301',
  'PET-302',
  'PET-303',
  'PET-304',
  'PET-305',
  'PET-306',
  'PET-307',
  'PET-308',
];

export const CGE_SUBJECTS: Subject[] = [
  // =========================================================================
  // 1. PROFESORADO DE EDUCACIÓN TECNOLÓGICA (Res. N° 1418/17 CGE)
  // =========================================================================
  makeSubject('PET-101', 'Pedagogía', PET_CAREER, 1, 'Anual', 3, 6),
  makeSubject('PET-102', 'Didáctica General', PET_CAREER, 1, 'Anual', 3, 6),
  makeSubject('PET-103', 'Procesos y Tecnologías I', PET_CAREER, 1, 'Anual', 4, 8),
  makeSubject('PET-104', 'Diseño y Construcción de Modelos I', PET_CAREER, 1, 'Anual', 4, 8),
  makeSubject('PET-105', 'Matemática', PET_CAREER, 1, 'Anual', 4, 6),
  makeSubject('PET-106', 'Estudios Socio-Culturales de la Tecnología', PET_CAREER, 1, '1° Cuatrimestre', 3, 5),
  makeSubject('PET-107', 'Práctica Profesional Docente I', PET_CAREER, 1, 'Anual', 4, 8),
  makeSubject('PET-108', 'Educación Tecnológica', PET_CAREER, 1, '2° Cuatrimestre', 3, 5),

  makeSubject('PET-201', 'Filosofía', PET_CAREER, 2, '1° Cuatrimestre', 3, 5, ['PET-101', 'PET-102'], [], ['PET-101', 'PET-102']),
  makeSubject('PET-202', 'Historia Social, Política Argentina y Latinoamericana', PET_CAREER, 2, 'Anual', 3, 6, ['PET-101', 'PET-102'], [], ['PET-101', 'PET-102']),
  makeSubject('PET-203', 'Psicología de la Educación', PET_CAREER, 2, '1° Cuatrimestre', 3, 5, ['PET-101', 'PET-102'], [], ['PET-101', 'PET-102']),
  makeSubject('PET-204', 'Procesos y Tecnologías II', PET_CAREER, 2, 'Anual', 4, 8, ['PET-103'], [], ['PET-103']),
  makeSubject('PET-205', 'Didáctica de la Educación Tecnológica I', PET_CAREER, 2, 'Anual', 4, 8, ['PET-102'], [], ['PET-102']),
  makeSubject('PET-206', 'Sujeto de la Educación', PET_CAREER, 2, '2° Cuatrimestre', 3, 5, ['PET-101', 'PET-102'], [], ['PET-101', 'PET-102']),
  makeSubject('PET-207', 'Diseño y Construcción de Modelos II', PET_CAREER, 2, 'Anual', 4, 8, ['PET-103', 'PET-104'], [], ['PET-103', 'PET-104']),
  makeSubject('PET-208', 'Física I', PET_CAREER, 2, 'Anual', 4, 6, ['PET-105'], [], ['PET-105']),
  makeSubject('PET-209', 'Estudios Socio-Históricos de la Tecnología', PET_CAREER, 2, '2° Cuatrimestre', 3, 5, ['PET-106'], [], ['PET-106']),
  makeSubject(
    'PET-210',
    'Práctica Profesional Docente II',
    PET_CAREER,
    2,
    'Anual',
    5,
    8,
    ['PET-108', 'PET-103', 'PET-104'],
    ['PET-107'],
    ['PET-107', 'PET-108', 'PET-103', 'PET-104'],
  ),

  makeSubject('PET-301', 'Derechos Humanos: Ética y Ciudadanía', PET_CAREER, 3, '1° Cuatrimestre', 3, 4),
  makeSubject('PET-302', 'Sociología de la Educación', PET_CAREER, 3, '1° Cuatrimestre', 3, 5, ['PET-101', 'PET-201'], [], ['PET-101', 'PET-201']),
  makeSubject('PET-303', 'Historia de la Educación Argentina', PET_CAREER, 3, '2° Cuatrimestre', 3, 5, ['PET-202'], [], ['PET-202']),
  makeSubject('PET-304', 'Procesos y Tecnologías III', PET_CAREER, 3, 'Anual', 4, 8, ['PET-204', 'PET-207'], [], ['PET-204', 'PET-207']),
  makeSubject(
    'PET-305',
    'Procesos y Tecnologías de Control, Programación y Robótica',
    PET_CAREER,
    3,
    'Anual',
    5,
    8,
    ['PET-108', 'PET-204', 'PET-207'],
    [],
    ['PET-108', 'PET-204', 'PET-207'],
  ),
  makeSubject('PET-306', 'Didáctica de la Educación Tecnológica II', PET_CAREER, 3, 'Anual', 4, 8, ['PET-205'], [], ['PET-205']),
  makeSubject('PET-307', 'Física II', PET_CAREER, 3, 'Anual', 4, 6, ['PET-208'], [], ['PET-208']),
  makeSubject(
    'PET-308',
    'Práctica Profesional Docente III',
    PET_CAREER,
    3,
    'Anual',
    6,
    10,
    ['PET-203', 'PET-206', 'PET-205', 'PET-204', 'PET-207'],
    ['PET-210'],
    ['PET-210', 'PET-203', 'PET-206', 'PET-205', 'PET-204', 'PET-207'],
  ),

  makeSubject('PET-401', 'Análisis y Organización de las Instituciones Educativas', PET_CAREER, 4, '1° Cuatrimestre', 3, 5, ['PET-302'], [], ['PET-302']),
  makeSubject('PET-402', 'Educación Sexual Integral', PET_CAREER, 4, '2° Cuatrimestre', 3, 4),
  makeSubject('PET-403', 'Filosofía y Epistemología de la Tecnología', PET_CAREER, 4, '1° Cuatrimestre', 3, 5, ['PET-209'], [], ['PET-209']),
  makeSubject(
    'PET-404',
    'Procesos y Tecnologías de la Información y las Comunicaciones',
    PET_CAREER,
    4,
    'Anual',
    4,
    8,
    ['PET-305', 'PET-304'],
    [],
    ['PET-305', 'PET-304'],
  ),
  makeSubject('PET-405', 'Investigación y Desarrollo en Ciencia y Tecnología', PET_CAREER, 4, '2° Cuatrimestre', 4, 6, ['PET-209'], [], ['PET-209']),
  makeSubject('PET-406', 'Procesos y Operaciones Unitarias', PET_CAREER, 4, 'Anual', 4, 8, ['PET-304', 'PET-307', 'PET-306'], [], ['PET-304', 'PET-307', 'PET-306']),
  makeSubject(
    'PET-407',
    'Práctica Profesional Docente IV',
    PET_CAREER,
    4,
    'Anual',
    8,
    12,
    [],
    PET_1_TO_3_CODES,
    PET_1_TO_3_CODES,
  ),

  // =========================================================================
  // 2. TECNICATURA SUPERIOR EN GASTRONOMÍA (Res. N° 0905 CGE)
  // Régimen: Regular para cursar y aprobada para rendir
  // =========================================================================
  makeSubject('TSG-01', 'Matemática', TSG_CAREER, 1, '1° Cuatrimestre', 3, 5),
  makeSubject('TSG-02', 'Alimentos', TSG_CAREER, 1, 'Anual', 4, 6),
  makeSubject('TSG-03', 'Idioma Extranjero: Inglés', TSG_CAREER, 1, 'Anual', 3, 5),
  makeSubject('TSG-04', 'Introducción a la Cocina', TSG_CAREER, 1, '1° Cuatrimestre', 4, 6),
  makeSubject('TSG-05', 'Cocina Básica', TSG_CAREER, 1, '2° Cuatrimestre', 6, 8),
  makeSubject('TSG-06', 'Relaciones Humanas', TSG_CAREER, 1, '1° Cuatrimestre', 3, 4),
  makeSubject('TSG-07', 'Química', TSG_CAREER, 1, '1° Cuatrimestre', 4, 6),
  makeSubject('TSG-08', 'Biología de los Alimentos', TSG_CAREER, 1, '2° Cuatrimestre', 4, 6),
  makeSubject('TSG-09', 'Administración', TSG_CAREER, 1, '2° Cuatrimestre', 3, 5),
  makeSubject('TSG-10', 'Informática I', TSG_CAREER, 1, '1° Cuatrimestre', 3, 4),
  makeSubject('TSG-11', 'Estado Sociedad y Trabajo', TSG_CAREER, 1, '2° Cuatrimestre', 3, 4),
  makeSubject('TSG-12', 'Práctica profesionalizante I', TSG_CAREER, 1, 'Anual', 6, 8),
  makeSubject('TSG-13', 'Marketing', TSG_CAREER, 1, '2° Cuatrimestre', 3, 5),

  makeSubject('TSG-14', 'Informática II', TSG_CAREER, 2, '1° Cuatrimestre', 3, 4, ['TSG-01', 'TSG-10'], [], ['TSG-01', 'TSG-10']),
  makeSubject('TSG-15', 'Ética y Deontología', TSG_CAREER, 2, '1° Cuatrimestre', 3, 4, ['TSG-06'], [], ['TSG-06']),
  makeSubject('TSG-16', 'Cocinas Étnicas', TSG_CAREER, 2, '2° Cuatrimestre', 4, 6, ['TSG-02'], [], ['TSG-02']),
  makeSubject('TSG-17', 'Costos', TSG_CAREER, 2, '1° Cuatrimestre', 4, 6, ['TSG-01', 'TSG-10'], [], ['TSG-01', 'TSG-10']),
  makeSubject('TSG-18', 'Idioma Extranjero: Francés', TSG_CAREER, 2, 'Anual', 3, 5),
  makeSubject('TSG-19', 'Bromatología', TSG_CAREER, 2, 'Anual', 4, 6, ['TSG-02', 'TSG-07', 'TSG-08'], [], ['TSG-02', 'TSG-07', 'TSG-08']),
  makeSubject('TSG-20', 'Gerenciamiento y Organización de eventos', TSG_CAREER, 2, '2° Cuatrimestre', 4, 6, ['TSG-06', 'TSG-09'], [], ['TSG-06', 'TSG-09']),
  makeSubject('TSG-21', 'Personal y Relaciones Públicas', TSG_CAREER, 2, '1° Cuatrimestre', 3, 5, ['TSG-06'], [], ['TSG-06']),
  makeSubject('TSG-22', 'Alimentos y su conservación', TSG_CAREER, 2, '2° Cuatrimestre', 4, 6, ['TSG-02', 'TSG-07', 'TSG-08'], [], ['TSG-02', 'TSG-07', 'TSG-08']),
  makeSubject('TSG-23', 'Legislación', TSG_CAREER, 2, '2° Cuatrimestre', 3, 4, ['TSG-11'], [], ['TSG-11']),
  makeSubject('TSG-24', 'Microbiología de los alimentos', TSG_CAREER, 2, 'Anual', 4, 6, ['TSG-02', 'TSG-07', 'TSG-08'], [], ['TSG-02', 'TSG-07', 'TSG-08']),
  makeSubject('TSG-25', 'Práctica profesionalizante II', TSG_CAREER, 2, 'Anual', 6, 8, ['TSG-12'], [], ['TSG-12']),

  makeSubject('TSG-26', 'Derechos Humanos', TSG_CAREER, 3, '1° Cuatrimestre', 3, 4, ['TSG-15'], [], ['TSG-15']),
  makeSubject('TSG-27', 'Repostería y pastelería', TSG_CAREER, 3, 'Anual', 5, 8, ['TSG-05'], [], ['TSG-05']),
  makeSubject('TSG-28', 'Gastronomía', TSG_CAREER, 3, 'Anual', 5, 8),
  makeSubject('TSG-29', 'Producción de Alimentos', TSG_CAREER, 3, 'Anual', 5, 8, ['TSG-02', 'TSG-04', 'TSG-14', 'TSG-25'], [], ['TSG-02', 'TSG-04', 'TSG-14', 'TSG-25']),
  makeSubject('TSG-30', 'Nutrición Humana', TSG_CAREER, 3, '1° Cuatrimestre', 4, 6, ['TSG-02', 'TSG-08', 'TSG-17', 'TSG-22', 'TSG-25'], [], ['TSG-02', 'TSG-08', 'TSG-17', 'TSG-22', 'TSG-25']),
  makeSubject('TSG-31', 'Gestión de la Calidad', TSG_CAREER, 3, '2° Cuatrimestre', 4, 6, ['TSG-19'], [], ['TSG-19']),
  makeSubject('TSG-32', 'Higiene y Seguridad alimentaria', TSG_CAREER, 3, '1° Cuatrimestre', 4, 6, ['TSG-07', 'TSG-08', 'TSG-17', 'TSG-22'], [], ['TSG-07', 'TSG-08', 'TSG-17', 'TSG-22']),
  makeSubject('TSG-33', 'Sanidad en la Producción de Alimentos', TSG_CAREER, 3, '2° Cuatrimestre', 4, 6, ['TSG-07', 'TSG-08', 'TSG-17', 'TSG-22'], [], ['TSG-07', 'TSG-08', 'TSG-17', 'TSG-22']),
  makeSubject('TSG-34', 'Catering', TSG_CAREER, 3, '2° Cuatrimestre', 4, 6, ['TSG-12', 'TSG-18'], [], ['TSG-12', 'TSG-18']),
  makeSubject('TSG-35', 'Idioma Extranjero: Portugués', TSG_CAREER, 3, 'Anual', 3, 5),
  makeSubject('TSG-36', 'Práctica Profesionalizante III', TSG_CAREER, 3, 'Anual', 8, 10, ['TSG-25'], [], ['TSG-25']),

  // =========================================================================
  // 3. TECNICATURA SUPERIOR EN TECNOLOGÍA DE LOS ALIMENTOS (Res. N° 1098 CGE)
  // =========================================================================
  makeSubject('TSTA-01', 'Problemáticas Sociales, Económicas y Políticas', TSTA_CAREER, 1, '1° Cuatrimestre', 3, 5),
  makeSubject('TSTA-02', 'Físico-Química', TSTA_CAREER, 1, 'Anual', 5, 8),
  makeSubject('TSTA-03', 'Toxicología', TSTA_CAREER, 1, '2° Cuatrimestre', 4, 6),
  makeSubject('TSTA-04', 'Lengua Extranjera: Inglés I', TSTA_CAREER, 1, 'Anual', 3, 5),
  makeSubject('TSTA-05', 'Matemática I', TSTA_CAREER, 1, 'Anual', 4, 6),
  makeSubject('TSTA-06', 'Organización y Gestión I', TSTA_CAREER, 1, '1° Cuatrimestre', 3, 5),
  makeSubject('TSTA-07', 'Procesos Productivos', TSTA_CAREER, 1, 'Anual', 4, 6),
  makeSubject('TSTA-08', 'Higiene y Seguridad de los Alimentos', TSTA_CAREER, 1, '1° Cuatrimestre', 4, 6),
  makeSubject('TSTA-09', 'Tecnología de los Alimentos I', TSTA_CAREER, 1, 'Anual', 5, 8),
  makeSubject('TSTA-10', 'Informática', TSTA_CAREER, 1, '2° Cuatrimestre', 3, 4),
  makeSubject('TSTA-11', 'Práctica Profesionalizante I', TSTA_CAREER, 1, 'Anual', 6, 8),

  makeSubject('TSTA-12', 'Lengua Extranjera: Inglés II', TSTA_CAREER, 2, 'Anual', 3, 5, ['TSTA-04'], [], ['TSTA-04']),
  makeSubject('TSTA-13', 'Matemática II', TSTA_CAREER, 2, '1° Cuatrimestre', 4, 6, ['TSTA-05'], [], ['TSTA-05']),
  makeSubject('TSTA-14', 'Organización y Gestión II', TSTA_CAREER, 2, '2° Cuatrimestre', 3, 5, ['TSTA-06'], [], ['TSTA-06']),
  makeSubject('TSTA-15', 'Química de los alimentos I', TSTA_CAREER, 2, 'Anual', 5, 8, ['TSTA-02', 'TSTA-03'], [], ['TSTA-02', 'TSTA-03']),
  makeSubject('TSTA-16', 'Estadística', TSTA_CAREER, 2, '2° Cuatrimestre', 4, 6, ['TSTA-05'], [], ['TSTA-05']),
  makeSubject('TSTA-17', 'Microbiología', TSTA_CAREER, 2, 'Anual', 5, 8, ['TSTA-03', 'TSTA-08'], [], ['TSTA-03', 'TSTA-08']),
  makeSubject('TSTA-18', 'Operaciones Unitarias', TSTA_CAREER, 2, 'Anual', 4, 6, ['TSTA-02', 'TSTA-07'], [], ['TSTA-02', 'TSTA-07']),
  makeSubject('TSTA-19', 'Tecnología de los Alimentos II', TSTA_CAREER, 2, 'Anual', 5, 8, ['TSTA-02', 'TSTA-09'], [], ['TSTA-02', 'TSTA-09']),
  makeSubject('TSTA-20', 'Bromatología I', TSTA_CAREER, 2, 'Anual', 4, 6, ['TSTA-02', 'TSTA-03', 'TSTA-07', 'TSTA-08'], [], ['TSTA-02', 'TSTA-03', 'TSTA-07', 'TSTA-08']),
  makeSubject('TSTA-21', 'Práctica Profesionalizante II', TSTA_CAREER, 2, 'Anual', 6, 8, ['TSTA-07', 'TSTA-08', 'TSTA-11'], [], ['TSTA-07', 'TSTA-08', 'TSTA-11']),

  makeSubject('TSTA-22', 'Derechos Humanos, Ética y Ciudadanía', TSTA_CAREER, 3, '1° Cuatrimestre', 3, 4),
  makeSubject('TSTA-23', 'Química de los Alimentos II', TSTA_CAREER, 3, 'Anual', 5, 8, ['TSTA-15'], [], ['TSTA-15']),
  makeSubject('TSTA-24', 'Microbiología de los Alimentos', TSTA_CAREER, 3, 'Anual', 5, 8, ['TSTA-17'], [], ['TSTA-17']),
  makeSubject('TSTA-25', 'Operaciones Unitarias y Sistemas de Control', TSTA_CAREER, 3, 'Anual', 4, 6, ['TSTA-18'], [], ['TSTA-18']),
  makeSubject('TSTA-26', 'Tecnología de los Alimentos III', TSTA_CAREER, 3, 'Anual', 5, 8, ['TSTA-19'], [], ['TSTA-19']),
  makeSubject('TSTA-27', 'Bromatología II', TSTA_CAREER, 3, 'Anual', 4, 6, ['TSTA-20'], [], ['TSTA-20']),
  makeSubject('TSTA-28', 'Gestión de Calidad', TSTA_CAREER, 3, '2° Cuatrimestre', 4, 6, ['TSTA-07', 'TSTA-15', 'TSTA-17'], [], ['TSTA-07', 'TSTA-15', 'TSTA-17']),
  makeSubject(
    'TSTA-29',
    'Práctica Profesionalizante III',
    TSTA_CAREER,
    3,
    'Anual',
    8,
    10,
    ['TSTA-12', 'TSTA-14', 'TSTA-15', 'TSTA-19', 'TSTA-21'],
    [],
    ['TSTA-12', 'TSTA-14', 'TSTA-15', 'TSTA-19', 'TSTA-21'],
  ),

  // =========================================================================
  // 4. TECNICATURA SUPERIOR EN MANTENIMIENTO INDUSTRIAL (Res. 1096/15 · 0196 CGE)
  // =========================================================================
  makeSubject('TSMI-01', 'Mantenimiento Industrial I', TSMI_CAREER, 1, 'Anual', 4, 8),
  makeSubject('TSMI-02', 'Tecnología y Problemáticas Sociales', TSMI_CAREER, 1, '1° Cuatrimestre', 3, 5),
  makeSubject('TSMI-03', 'Materiales', TSMI_CAREER, 1, 'Anual', 4, 6),
  makeSubject('TSMI-04', 'Matemática', TSMI_CAREER, 1, 'Anual', 5, 8),
  makeSubject('TSMI-05', 'Física', TSMI_CAREER, 1, 'Anual', 4, 6),
  makeSubject('TSMI-06', 'Sistemas de Representación I', TSMI_CAREER, 1, 'Anual', 4, 6),
  makeSubject('TSMI-07', 'Química Aplicada', TSMI_CAREER, 1, '1° Cuatrimestre', 3, 5),
  makeSubject('TSMI-08', 'Electrotecnia I', TSMI_CAREER, 1, 'Anual', 5, 8),
  makeSubject('TSMI-09', 'Informática', TSMI_CAREER, 1, '2° Cuatrimestre', 3, 5),
  makeSubject('TSMI-10', 'Práctica Profesionalizante I', TSMI_CAREER, 1, 'Anual', 6, 8),

  makeSubject('TSMI-11', 'Ética y Deontología Profesional', TSMI_CAREER, 2, '1° Cuatrimestre', 3, 4, ['TSMI-02', 'TSMI-10'], [], ['TSMI-02', 'TSMI-10']),
  makeSubject('TSMI-12', 'Mantenimiento Industrial II', TSMI_CAREER, 2, 'Anual', 5, 8, ['TSMI-01', 'TSMI-03', 'TSMI-08', 'TSMI-09', 'TSMI-10'], [], ['TSMI-01', 'TSMI-03', 'TSMI-08', 'TSMI-09', 'TSMI-10']),
  makeSubject('TSMI-13', 'Lengua Extranjera: Inglés Técnico I', TSMI_CAREER, 2, 'Anual', 3, 5),
  makeSubject('TSMI-14', 'Electrotecnia II', TSMI_CAREER, 2, 'Anual', 5, 8, ['TSMI-08', 'TSMI-03', 'TSMI-04', 'TSMI-05'], [], ['TSMI-08', 'TSMI-03', 'TSMI-04', 'TSMI-05']),
  makeSubject('TSMI-15', 'Máquinas y Herramientas', TSMI_CAREER, 2, 'Anual', 5, 8, ['TSMI-03', 'TSMI-04', 'TSMI-05', 'TSMI-08', 'TSMI-09', 'TSMI-06', 'TSMI-10'], [], ['TSMI-03', 'TSMI-04', 'TSMI-05', 'TSMI-08', 'TSMI-09', 'TSMI-06', 'TSMI-10']),
  makeSubject('TSMI-16', 'Mecánica de los Fluidos', TSMI_CAREER, 2, '1° Cuatrimestre', 4, 6, ['TSMI-04', 'TSMI-05', 'TSMI-07'], [], ['TSMI-04', 'TSMI-05', 'TSMI-07']),
  makeSubject('TSMI-17', 'Sistemas de Representación II', TSMI_CAREER, 2, '2° Cuatrimestre', 4, 6, ['TSMI-06', 'TSMI-09', 'TSMI-04'], [], ['TSMI-06', 'TSMI-09', 'TSMI-04']),
  makeSubject('TSMI-18', 'Automatización y Control', TSMI_CAREER, 2, 'Anual', 4, 6, ['TSMI-04', 'TSMI-05', 'TSMI-08', 'TSMI-09', 'TSMI-06'], [], ['TSMI-04', 'TSMI-05', 'TSMI-08', 'TSMI-09', 'TSMI-06']),
  makeSubject('TSMI-19', 'Investigación I', TSMI_CAREER, 2, '2° Cuatrimestre', 3, 5, ['TSMI-04', 'TSMI-09', 'TSMI-01', 'TSMI-02'], [], ['TSMI-04', 'TSMI-09', 'TSMI-01', 'TSMI-02']),
  makeSubject('TSMI-20', 'Práctica Profesionalizante II', TSMI_CAREER, 2, 'Anual', 6, 8, ['TSMI-10', 'TSMI-01', 'TSMI-03', 'TSMI-04', 'TSMI-05', 'TSMI-07', 'TSMI-08', 'TSMI-02', 'TSMI-09', 'TSMI-06'], [], ['TSMI-10', 'TSMI-01', 'TSMI-03', 'TSMI-04', 'TSMI-05', 'TSMI-07', 'TSMI-08', 'TSMI-02', 'TSMI-09', 'TSMI-06']),

  makeSubject('TSMI-21', 'Derechos Humanos', TSMI_CAREER, 3, '1° Cuatrimestre', 3, 4, ['TSMI-11'], ['TSMI-02'], ['TSMI-11', 'TSMI-02']),
  makeSubject('TSMI-22', 'Buenas Prácticas de Mantenimiento', TSMI_CAREER, 3, '1° Cuatrimestre', 4, 6, ['TSMI-15', 'TSMI-20', 'TSMI-12', 'TSMI-14'], ['TSMI-03', 'TSMI-08', 'TSMI-09'], ['TSMI-15', 'TSMI-20', 'TSMI-12', 'TSMI-14', 'TSMI-03', 'TSMI-08', 'TSMI-09']),
  makeSubject('TSMI-23', 'Lengua Extranjera: Inglés Técnico II', TSMI_CAREER, 3, 'Anual', 3, 5, ['TSMI-13'], [], ['TSMI-13']),
  makeSubject('TSMI-24', 'Investigación II', TSMI_CAREER, 3, '1° Cuatrimestre', 3, 5, ['TSMI-19', 'TSMI-12'], ['TSMI-10', 'TSMI-09'], ['TSMI-19', 'TSMI-12', 'TSMI-10', 'TSMI-09']),
  makeSubject('TSMI-25', 'Tecnología del Mantenimiento', TSMI_CAREER, 3, 'Anual', 5, 8, ['TSMI-12', 'TSMI-18', 'TSMI-15'], ['TSMI-01', 'TSMI-03', 'TSMI-08', 'TSMI-09', 'TSMI-10'], ['TSMI-12', 'TSMI-18', 'TSMI-15', 'TSMI-01', 'TSMI-03', 'TSMI-08', 'TSMI-09', 'TSMI-10']),
  makeSubject('TSMI-26', 'Calidad en Procesos Productivos y Servicios', TSMI_CAREER, 3, '2° Cuatrimestre', 4, 6, ['TSMI-20', 'TSMI-12'], ['TSMI-01', 'TSMI-03', 'TSMI-08', 'TSMI-09'], ['TSMI-20', 'TSMI-12', 'TSMI-01', 'TSMI-03', 'TSMI-08', 'TSMI-09']),
  makeSubject('TSMI-27', 'Seguridad, Higiene y Ambiente', TSMI_CAREER, 3, 'Anual', 4, 6, ['TSMI-11', 'TSMI-12', 'TSMI-15', 'TSMI-20', 'TSMI-17'], ['TSMI-03', 'TSMI-08', 'TSMI-09', 'TSMI-02', 'TSMI-06'], ['TSMI-11', 'TSMI-12', 'TSMI-15', 'TSMI-20', 'TSMI-17', 'TSMI-03', 'TSMI-08', 'TSMI-09', 'TSMI-02', 'TSMI-06']),
  makeSubject('TSMI-28', 'Tecnología de Organización y Gestión', TSMI_CAREER, 3, '2° Cuatrimestre', 4, 6, ['TSMI-20', 'TSMI-12', 'TSMI-11', 'TSMI-19'], ['TSMI-02', 'TSMI-09'], ['TSMI-20', 'TSMI-12', 'TSMI-11', 'TSMI-19', 'TSMI-02', 'TSMI-09']),
  makeSubject('TSMI-29', 'Práctica Profesionalizante III', TSMI_CAREER, 3, 'Anual', 8, 10, ['TSMI-20', 'TSMI-11', 'TSMI-12', 'TSMI-13', 'TSMI-15', 'TSMI-16', 'TSMI-18'], ['TSMI-10'], ['TSMI-20', 'TSMI-11', 'TSMI-12', 'TSMI-13', 'TSMI-15', 'TSMI-16', 'TSMI-18', 'TSMI-10']),
];

function escapeSql(value: string): string {
  return value.replace(/'/g, "''");
}

export function buildCgePlansMigrationSql(): string {
  const careerValues = CGE_CAREER_SPECS.map(
    (c) =>
      `('${escapeSql(c.code)}', '${escapeSql(c.name)}', '${escapeSql(c.faculty)}', '${escapeSql(c.planCode)}', ${c.durationYears}, '${escapeSql(c.campus)}')`,
  ).join(',\n  ');

  const subjectValues = CGE_SUBJECTS.map(
    (s) =>
      `('${escapeSql(s.code)}', '${escapeSql(s.name)}', '${escapeSql(s.career ?? '')}', ${s.year}, '${escapeSql(s.term)}', ${s.weeklyHours}, ${s.credits}, ${Boolean(s.isElective)})`,
  ).join(',\n  ');

  const corrTuples: string[] = [];
  for (const s of CGE_SUBJECTS) {
    for (const req of s.reqRegularToEnroll) {
      corrTuples.push(`('${escapeSql(s.code)}', '${escapeSql(req)}', 'regular_cursar')`);
    }
    for (const req of s.reqApprovedToEnroll) {
      corrTuples.push(`('${escapeSql(s.code)}', '${escapeSql(req)}', 'aprobada_cursar')`);
    }
    for (const req of s.reqApprovedToPassFinal) {
      corrTuples.push(`('${escapeSql(s.code)}', '${escapeSql(req)}', 'aprobada_final')`);
    }
  }

  return `-- Carga completa e idempotente de Carreras, Materias y Correlativas CGE Entre Ríos (PET, TSG, TSTA, TSMI)
alter table public.materias add column if not exists carrera text default 'Ingeniería en Sistemas de Información';

insert into public.carreras (codigo, nombre, facultad, plan_codigo, duracion_anios, sede)
values
  ${careerValues}
on conflict (codigo) do update set
  nombre = excluded.nombre,
  facultad = excluded.facultad,
  plan_codigo = excluded.plan_codigo,
  duracion_anios = excluded.duracion_anios,
  sede = excluded.sede;

insert into public.materias (codigo, nombre, carrera, anio, regimen, horas_semanales, creditos, es_optativa)
values
  ${subjectValues}
on conflict (codigo) do update set
  nombre = excluded.nombre,
  carrera = excluded.carrera,
  anio = excluded.anio,
  regimen = excluded.regimen,
  horas_semanales = excluded.horas_semanales,
  creditos = excluded.creditos,
  es_optativa = excluded.es_optativa;

delete from public.correlativas
where materia_codigo like 'PET-%'
   or materia_codigo like 'TSG-%'
   or materia_codigo like 'TSTA-%'
   or materia_codigo like 'TSMI-%';

insert into public.correlativas (materia_codigo, correlativa_codigo, tipo_requisito)
values
  ${corrTuples.join(',\n  ')}
on conflict (materia_codigo, correlativa_codigo, tipo_requisito) do nothing;

-- Oferta académica base (1 comisión de cursada y 1 mesa de examen por asignatura si aún no existen)
insert into public.oferta_academica (
  tipo,
  materia_codigo,
  carrera,
  codigo_comision_o_llamado,
  turno,
  horario_o_hora,
  docente_o_tribunal,
  aula,
  cupo_maximo,
  cupo_ocupado,
  periodo,
  condiciones_permitidas
)
select
  'cursada',
  m.codigo,
  m.carrera,
  'COM-' || m.codigo,
  case when m.anio = 1 then 'Mañana' when m.anio = 2 then 'Tarde' else 'Noche' end,
  case when m.anio = 1 then 'Lun y Mié 08:30–11:30' when m.anio = 2 then 'Mar y Jue 14:00–17:00' else 'Vie 18:30–21:30' end,
  'Cuerpo Docente Asignado',
  'Sede Central · Aula ' || (100 + m.anio)::text,
  40,
  0,
  'Ciclo Lectivo 2026',
  array['Regular', 'Libre']
from public.materias m
where not exists (
  select 1 from public.oferta_academica oa
  where oa.materia_codigo = m.codigo and oa.tipo = 'cursada'
);

insert into public.oferta_academica (
  tipo,
  materia_codigo,
  carrera,
  codigo_comision_o_llamado,
  horario_o_hora,
  fecha_examen,
  docente_o_tribunal,
  aula,
  cupo_maximo,
  cupo_ocupado,
  periodo,
  condiciones_permitidas
)
select
  'examen_final',
  m.codigo,
  m.carrera,
  '1° Llamado',
  '18:00 hs',
  date '2026-12-15',
  'Tribunal Evaluador Titular',
  'Sede Central · Aula ' || (200 + m.anio)::text,
  45,
  0,
  'Turno Noviembre / Diciembre 2026',
  array['Regular', 'Libre']
from public.materias m
where not exists (
  select 1 from public.oferta_academica oa
  where oa.materia_codigo = m.codigo and oa.tipo = 'examen_final'
);`;
}
