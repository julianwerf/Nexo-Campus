import {
  IonButton,
  IonIcon,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
} from '@ionic/react';
import { downloadOutline, printOutline } from 'ionicons/icons';
import { useMemo, useState } from 'react';
import {
  AcademicRecordEntry,
  CourseEnrollment,
  StudentProfile,
  Subject,
} from '../types/academic';
import {
  computeAcademicStats,
  exportAcademicHistoryCsv,
  formatDateAr,
} from '../utils/correlatives';
import { StatusText } from './StatusText';

interface AcademicHistoryViewProps {
  student: StudentProfile;
  subjects: Subject[];
  records: AcademicRecordEntry[];
  courseEnrollments: CourseEnrollment[];
}

type HistoryFilter = 'todos' | 'aprobadas' | 'regulares' | 'desaprobadas';

export function AcademicHistoryView({
  student,
  subjects,
  records,
  courseEnrollments,
}: AcademicHistoryViewProps) {
  const [filter, setFilter] = useState<HistoryFilter>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = computeAcademicStats(subjects, records, courseEnrollments);

  const filteredRecords = useMemo(() => {
    return [...records]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((r) => {
        const matchesSearch =
          searchQuery.trim() === '' ||
          r.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.subjectCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.actaCode.toLowerCase().includes(searchQuery.toLowerCase());
        if (!matchesSearch) return false;

        if (filter === 'aprobadas') {
          return (
            r.result === 'Aprobada' ||
            r.result === 'Promoción' ||
            r.result === 'Equivalencia'
          );
        }
        if (filter === 'regulares') return r.result === 'Regularizada';
        if (filter === 'desaprobadas') return r.result === 'Desaprobada';
        return true;
      });
  }, [records, filter, searchQuery]);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {student.career} · {student.planCode}
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Historia Académica Completa
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <IonButton
              type="button"
              size="small"
              fill="outline"
              color="medium"
              onClick={() => exportAcademicHistoryCsv(records, student)}
              className="normal-case text-xs font-medium"
            >
              <IonIcon slot="start" icon={downloadOutline} aria-hidden="true" />
              Exportar CSV
            </IonButton>
            <IonButton
              type="button"
              size="small"
              onClick={() => window.print()}
              className="normal-case text-xs font-semibold"
            >
              <IonIcon slot="start" icon={printOutline} aria-hidden="true" />
              Imprimir Analítico
            </IonButton>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-5 border-b border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Promedio sin aplazos</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-0.5">
              {stats.avgWithoutFails.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Promedio con aplazos</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-0.5">
              {stats.avgWithFails.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Asignaturas aprobadas</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-0.5">
              {stats.approvedCount}{' '}
              <span className="text-sm font-normal text-slate-500">
                / {stats.totalSubjects}
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Aplazos registrados</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-0.5">
              {stats.failCount}
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-4 no-print">
          <div className="overflow-x-auto">
            <IonSegment
              value={filter}
              onIonChange={(e) =>
                setFilter((e.detail.value as HistoryFilter) ?? 'todos')
              }
              className="bg-slate-100 rounded-lg p-0.5 w-auto"
            >
              <IonSegmentButton value="todos" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">Todos</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="aprobadas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Aprobadas
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="regulares" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Regularizadas
                </IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="desaprobadas" className="min-h-[36px]">
                <IonLabel className="text-xs normal-case px-2">
                  Desaprobadas
                </IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          <div className="w-full lg:w-72 border border-slate-300 rounded-lg overflow-hidden">
            <IonSearchbar
              value={searchQuery}
              onIonInput={(e) => setSearchQuery(String(e.detail.value ?? ''))}
              placeholder="Buscar materia o acta..."
              debounce={150}
              className="nexo-searchbar text-sm"
            />
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Código</th>
                <th className="py-3 px-4">Actividad Curricular</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Período / Turno</th>
                <th className="py-3 px-4">Resultado</th>
                <th className="py-3 px-4">Acta · Libro/Folio</th>
                <th className="py-3 px-5 text-right">Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 px-6 text-center text-sm text-slate-500"
                  >
                    No se encontraron registros académicos con los filtros
                    aplicados.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-mono text-xs font-medium text-sky-800 whitespace-nowrap">
                      {rec.subjectCode}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {rec.subjectName}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {formatDateAr(rec.date)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {rec.period}
                    </td>
                    <td className="py-3 px-4">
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
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                      {rec.actaCode} · {rec.bookFolio}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {rec.grade !== null ? rec.grade : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
