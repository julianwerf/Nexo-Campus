import { IonButton, IonIcon } from '@ionic/react';
import {
  arrowForwardOutline,
  barChartOutline,
  calendarOutline,
  documentTextOutline,
  schoolOutline,
} from 'ionicons/icons';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AcademicRecordEntry,
  Commission,
  CourseEnrollment,
  ExamEnrollment,
  ExamTable,
  StudentProfile,
  StudentSection,
  Subject,
} from '../types/academic';
import { computeAcademicStats, formatDateAr } from '../utils/correlatives';
import { StatusText } from './StatusText';

interface DashboardHomeProps {
  student: StudentProfile;
  subjects: Subject[];
  records: AcademicRecordEntry[];
  commissions: Commission[];
  examTables: ExamTable[];
  courseEnrollments: CourseEnrollment[];
  examEnrollments: ExamEnrollment[];
  onNavigate: (section: StudentSection) => void;
}

export function DashboardHome({
  student,
  subjects,
  records,
  commissions,
  examTables,
  courseEnrollments,
  examEnrollments,
  onNavigate,
}: DashboardHomeProps) {
  const stats = computeAcademicStats(subjects, records, courseEnrollments);
  const activeCursadas = courseEnrollments.filter((e) => e.status === 'Activa');
  const activeExams = examEnrollments.filter((e) => e.status === 'Inscripto');

  const subjectMap = new Map(subjects.map((s) => [s.code, s]));
  const commissionMap = new Map(commissions.map((c) => [c.id, c]));
  const examMap = new Map(examTables.map((m) => [m.id, m]));

  const recentRecords = [...records]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const pendingCount = Math.max(0, stats.totalSubjects - stats.approvedCount);
  const progressChartData = [
    {
      name: 'Aprobadas',
      cantidad: stats.approvedCount,
      fill: '#059669',
    },
    {
      name: 'Pendientes',
      cantidad: pendingCount,
      fill: '#94a3b8',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {student.faculty} · {student.campus}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 text-balance">
              {student.career}
            </h1>
            <p className="text-sm text-slate-600">
              {student.planCode} · Legajo{' '}
              <span className="font-mono tabular-nums text-slate-900">
                {student.legajo}
              </span>{' '}
              · Cohorte{' '}
              <span className="font-mono tabular-nums text-slate-900">
                {student.cohort}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <IonButton
              type="button"
              size="small"
              onClick={() => onNavigate('cursadas')}
              className="normal-case font-semibold text-xs"
            >
              Inscribirse a Cursadas
            </IonButton>
            <IonButton
              type="button"
              size="small"
              fill="outline"
              color="medium"
              onClick={() => onNavigate('examenes')}
              className="normal-case font-medium text-xs"
            >
              Mesas de Examen
            </IonButton>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-5">
          <div>
            <p className="text-xs text-slate-500">Avance del Plan</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                {stats.progressPercent}%
              </span>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {stats.approvedCount}/{stats.totalSubjects} mat.
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-sky-700 transition-all duration-300"
                style={{ width: `${stats.progressPercent}%` }}
              />
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-500">Promedio (sin aplazos)</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                {stats.avgWithoutFails.toFixed(2)}
              </span>
              <span className="text-xs text-slate-500">Escala 1–10</span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
              Con aplazos: {stats.avgWithFails.toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Regularidades Vigentes</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                {stats.regularizedCount}
              </span>
              <span className="text-xs text-slate-500">pendientes de final</span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Habilitadas para rendir final
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Créditos Acumulados</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                {stats.creditsEarned}
              </span>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                / {stats.totalCredits} cr.
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Condición: {student.regularityStatus}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Cursadas en Curso · 2° Cuatrimestre 2026
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comisiones confirmadas con horario y aula asignada
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('cursadas')}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                <span>Gestionar</span>
                <IonIcon icon={arrowForwardOutline} className="text-sm" aria-hidden="true" />
              </button>
            </div>

            {activeCursadas.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm text-slate-600">
                  No registrás inscripciones activas a cursadas en este período.
                </p>
                <div className="mt-3">
                  <IonButton
                    type="button"
                    size="small"
                    onClick={() => onNavigate('cursadas')}
                    className="normal-case text-xs font-semibold"
                  >
                    Explorar Oferta de Cursadas
                  </IonButton>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {activeCursadas.map((enr) => {
                  const sub = subjectMap.get(enr.subjectCode);
                  const com = commissionMap.get(enr.commissionId);
                  if (!sub || !com) return null;
                  return (
                    <div
                      key={enr.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-medium text-sky-800">
                            {sub.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Comisión {com.code}</span>
                          <span aria-hidden="true">·</span>
                          <span>Turno {com.shift}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                          {sub.name}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {com.schedule} · {com.buildingRoom}
                        </p>
                      </div>
                      <div className="sm:text-right shrink-0">
                        <StatusText variant="cursando" label="Inscripción Activa" />
                        <p className="text-xs text-slate-500 mt-1">
                          {com.professor}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200 rounded-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Últimos Movimientos en Historia Académica
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Actas cerradas volcadas a tu analítico
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('historia')}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                <span>Ver historial completo</span>
                <IonIcon icon={arrowForwardOutline} className="text-sm" aria-hidden="true" />
              </button>
            </div>

            {recentRecords.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-slate-500">
                Aún no hay actas cerradas registradas en tu historia académica.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                      <th className="py-2.5 px-6">Asignatura</th>
                      <th className="py-2.5 px-3">Fecha</th>
                      <th className="py-2.5 px-3">Condición</th>
                      <th className="py-2.5 px-6 text-right">Nota</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {recentRecords.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-6">
                          <span className="font-mono text-xs text-slate-500 mr-2">
                            {rec.subjectCode}
                          </span>
                          <span className="font-medium text-slate-900">
                            {rec.subjectName}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                          {formatDateAr(rec.date)}
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusText
                            variant={
                              rec.result === 'Promoción'
                                ? 'promocion'
                                : rec.result === 'Aprobada' ||
                                  rec.result === 'Equivalencia'
                                ? 'aprobada'
                                : rec.result === 'Regularizada'
                                ? 'regular'
                                : 'desaprobada'
                            }
                            label={rec.result}
                          />
                        </td>
                        <td className="py-2.5 px-6 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {rec.grade !== null ? rec.grade : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="xl:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <IonIcon
                  icon={barChartOutline}
                  className="text-sky-800 text-base"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Progreso Académico
                  </h2>
                  <p className="text-xs text-slate-500">
                    Materias aprobadas vs. pendientes del plan
                  </p>
                </div>
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-sky-800">
                {stats.approvedCount}/{stats.totalSubjects}
              </span>
            </div>

            <div className="p-5">
              {stats.totalSubjects === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  Sin asignaturas registradas en el plan de estudios.
                </p>
              ) : (
                <>
                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={progressChartData}
                        margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#e2e8f0"
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 12, fill: '#475569' }}
                          axisLine={{ stroke: '#cbd5e1' }}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 12, fill: '#64748b' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: '#f8fafc' }}
                          contentStyle={{
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            fontSize: '12px',
                          }}
                          formatter={(value) => [
                            `${value} materias`,
                            'Cantidad',
                          ]}
                        />
                        <Bar
                          dataKey="cantidad"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={64}
                        >
                          {progressChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-600" />
                      <span>
                        Aprobadas:{' '}
                        <strong className="font-mono tabular-nums text-slate-900">
                          {stats.approvedCount}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-slate-400" />
                      <span>
                        Pendientes:{' '}
                        <strong className="font-mono tabular-nums text-slate-900">
                          {pendingCount}
                        </strong>
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IonIcon icon={calendarOutline} className="text-sky-800 text-base" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Próximos Exámenes Finales
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('examenes')}
                className="text-xs font-medium text-sky-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                Inscribirse
              </button>
            </div>

            {activeExams.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <p className="text-sm text-slate-600">
                  No tenés inscripciones vigentes a mesas de examen.
                </p>
                <div className="mt-3">
                  <IonButton
                    type="button"
                    size="small"
                    fill="outline"
                    onClick={() => onNavigate('examenes')}
                    className="normal-case text-xs"
                  >
                    Ver Mesas Disponibles
                  </IonButton>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {activeExams.map((enr) => {
                  const table = examMap.get(enr.examTableId);
                  const sub = subjectMap.get(enr.subjectCode);
                  if (!table || !sub) return null;
                  return (
                    <div key={enr.id} className="px-6 py-4 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-mono tabular-nums">
                          {formatDateAr(table.date)} · {table.time}
                        </span>
                        <span className="font-medium text-sky-800">
                          Condición {enr.condition}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">
                        {sub.code} · {sub.name}
                      </p>
                      <p className="text-xs text-slate-600">
                        {table.room} · Tribunal: {table.tribunal}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200 rounded-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
              <IonIcon icon={schoolOutline} className="text-sky-800 text-base" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Calendario Académico Vigente
              </h2>
            </div>
            <div className="divide-y divide-slate-200 text-sm">
              <div className="px-6 py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">
                    Turno Exámenes Noviembre / Diciembre
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Inscripción hasta 48 hs hábiles previas a cada mesa
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                  01/12 – 19/12
                </span>
              </div>
              <div className="px-6 py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">
                    Cierre de Actas 2° Cuatrimestre
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Carga definitiva de regularidades y promociones
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                  27/11/2026
                </span>
              </div>
              <div className="px-6 py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">
                    Revalidación Anual de Alumno Regular
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Emisión automática disponible en Trámites
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                  Vigente
                </span>
              </div>
            </div>
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-600">
                ¿Necesitás constancia para presentar?
              </span>
              <button
                type="button"
                onClick={() => onNavigate('tramites')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 hover:underline cursor-pointer min-h-[36px]"
              >
                <IonIcon icon={documentTextOutline} className="text-sm" aria-hidden="true" />
                <span>Solicitar Certificado</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
