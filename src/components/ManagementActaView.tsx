import {
  IonButton,
  IonIcon,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import {
  checkmarkCircleOutline,
  lockClosedOutline,
  lockOpenOutline,
} from 'ionicons/icons';
import { useEffect, useState } from 'react';
import {
  AcademicActa,
  ActaRosterRow,
  InscripcionGradingState,
} from '../types/academic';
import { formatDateAr } from '../utils/correlatives';
import { StatusText } from './StatusText';

interface ManagementActaViewProps {
  actas: AcademicActa[];
  isAdmin?: boolean;
  onUpdateRow: (
    actaId: string,
    row: ActaRosterRow,
    patch: Partial<ActaRosterRow>,
  ) => Promise<void>;
  onCloseActa: (acta: AcademicActa) => Promise<void>;
  onReopenActa?: (acta: AcademicActa) => Promise<void>;
}

const CURSADA_STATES: InscripcionGradingState[] = [
  'Activa',
  'Cursando',
  'Promoción',
  'Regularizada',
  'Libre',
  'Desaprobada',
  'Ausente',
];

const EXAM_STATES: InscripcionGradingState[] = [
  'Inscripto',
  'Aprobada',
  'Desaprobada',
  'Ausente',
];

export function ManagementActaView({
  actas,
  isAdmin = false,
  onUpdateRow,
  onCloseActa,
  onReopenActa,
}: ManagementActaViewProps) {
  const [selectedActaId, setSelectedActaId] = useState<string>(
    actas[0]?.id ?? '',
  );
  const [closing, setClosing] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (actas.length > 0 && !actas.some((a) => a.id === selectedActaId)) {
      setSelectedActaId(actas[0].id);
    }
  }, [actas, selectedActaId]);

  const selectedActa = actas.find((a) => a.id === selectedActaId) ?? actas[0];

  const availableStates =
    selectedActa?.type === 'Cursada' ? CURSADA_STATES : EXAM_STATES;

  const handleCloseActa = async () => {
    if (!selectedActa || selectedActa.status === 'Cerrada') return;
    setClosing(true);
    try {
      await onCloseActa(selectedActa);
      setConfirmationMessage(
        `El acta ${selectedActa.codigoActa} (${selectedActa.subjectCode} · ${selectedActa.subjectName}) fue cerrada y volcada a Historia Académica.`,
      );
    } finally {
      setClosing(false);
    }
  };

  const handleReopenActa = async () => {
    if (!selectedActa || !onReopenActa || selectedActa.status !== 'Cerrada') {
      return;
    }
    setClosing(true);
    try {
      await onReopenActa(selectedActa);
      setConfirmationMessage(
        `El acta ${selectedActa.codigoActa} fue reabierta con permisos de Administrador.`,
      );
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Gestión Docente y Bedelía · Inscripciones y Actas
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Comisiones Asignadas, Carga de Notas y Cierre de Actas
            </h1>
          </div>

          {actas.length > 0 && (
            <div className="flex items-center gap-2 border border-slate-300 rounded-lg px-3 bg-white">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Comisión / Acta:
              </span>
              <IonSelect
                interface="popover"
                value={selectedActa?.id ?? ''}
                onIonChange={(e) => {
                  setSelectedActaId(String(e.detail.value ?? ''));
                  setConfirmationMessage(null);
                }}
                className="text-sm min-h-[38px]"
              >
                {actas.map((a) => (
                  <IonSelectOption key={a.id} value={a.id}>
                    {a.type} · {a.subjectCode} {a.subjectName} ({a.status})
                  </IonSelectOption>
                ))}
              </IonSelect>
            </div>
          )}
        </div>

        {confirmationMessage && (
          <div className="mt-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
            <IonIcon
              icon={checkmarkCircleOutline}
              className="text-base text-emerald-700 shrink-0"
              aria-hidden="true"
            />
            <span>{confirmationMessage}</span>
          </div>
        )}
      </section>

      {!selectedActa ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          No hay comisiones o actas asignadas en este período.
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-sky-800">
                  {selectedActa.codigoActa}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedActa.type}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {formatDateAr(selectedActa.date)}
                </span>
                <span aria-hidden="true">·</span>
                <StatusText
                  variant={
                    selectedActa.status === 'Abierta' ? 'abierta' : 'cerrada'
                  }
                  label={
                    selectedActa.status === 'Abierta'
                      ? 'Acta Abierta'
                      : 'Acta Cerrada'
                  }
                />
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {selectedActa.subjectCode} · {selectedActa.subjectName}
              </h2>
              <p className="text-xs text-slate-600">
                {selectedActa.commissionOrTurn} · Docente responsable:{' '}
                {selectedActa.professor}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {selectedActa.status === 'Cerrada' && isAdmin && onReopenActa && (
                <IonButton
                  type="button"
                  size="small"
                  fill="outline"
                  color="warning"
                  disabled={closing}
                  onClick={handleReopenActa}
                  className="normal-case text-xs font-semibold"
                >
                  <IonIcon
                    slot="start"
                    icon={lockOpenOutline}
                    aria-hidden="true"
                  />
                  Reabrir Acta
                </IonButton>
              )}

              <IonButton
                type="button"
                size="small"
                disabled={selectedActa.status === 'Cerrada' || closing}
                onClick={handleCloseActa}
                className="normal-case text-xs font-semibold"
              >
                <IonIcon
                  slot="start"
                  icon={lockClosedOutline}
                  aria-hidden="true"
                />
                {closing
                  ? 'Procesando...'
                  : selectedActa.status === 'Abierta'
                  ? 'Cerrar Acta'
                  : 'Acta Cerrada'}
              </IonButton>
            </div>
          </div>

          {selectedActa.roster.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No hay alumnos inscriptos en esta comisión o mesa todavía.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-6">Legajo</th>
                    <th className="py-3 px-4">Apellido y Nombre</th>
                    <th className="py-3 px-4">Comprobante</th>
                    <th className="py-3 px-4">Estado en Inscripciones</th>
                    <th className="py-3 px-6 text-right">Nota (1–10)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {selectedActa.roster.map((row) => {
                    const isClosed = selectedActa.status === 'Cerrada';
                    return (
                      <tr
                        key={row.inscripcionId}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="py-3 px-6 font-mono tabular-nums text-xs font-medium text-slate-700 whitespace-nowrap">
                          {row.studentLegajo}
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-900">
                          {row.studentName}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500">
                          {row.receiptCode}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            disabled={isClosed}
                            value={row.condition}
                            aria-label={`Estado para ${row.studentName}`}
                            onChange={(e) =>
                              onUpdateRow(selectedActa.id, row, {
                                condition: e.target
                                  .value as InscripcionGradingState,
                              })
                            }
                            className="text-xs font-medium bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 disabled:bg-slate-100 disabled:text-slate-500"
                          >
                            {availableStates.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-6 text-right">
                          <input
                            type="number"
                            min={1}
                            max={10}
                            disabled={isClosed || row.condition === 'Ausente'}
                            value={row.grade ?? ''}
                            placeholder="—"
                            aria-label={`Nota para ${row.studentName}`}
                            onChange={(e) => {
                              const val = e.target.value;
                              const num =
                                val === ''
                                  ? null
                                  : Math.max(1, Math.min(10, Number(val)));
                              onUpdateRow(selectedActa.id, row, {
                                grade: num,
                              });
                            }}
                            className="w-20 text-right font-mono tabular-nums text-sm bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
