import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonModal,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { closeOutline, printOutline } from 'ionicons/icons';
import {
  INSTITUTION_NAME,
  UNIVERSITY_SEAL_URL,
} from '../services/academicService';
import { ReceiptData, StudentProfile } from '../types/academic';

interface ReceiptModalProps {
  receipt: ReceiptData | null;
  student: StudentProfile;
  onClose: () => void;
}

export function ReceiptModal({ receipt, student, onClose }: ReceiptModalProps) {
  return (
    <IonModal isOpen={Boolean(receipt)} onDidDismiss={onClose}>
      {receipt && (
        <>
          <IonHeader className="ion-no-border no-print">
            <IonToolbar className="border-b border-slate-200 px-2">
              <IonTitle className="font-display text-base font-semibold text-slate-900">
                {receipt.title}
              </IonTitle>
              <IonButtons slot="end">
                <IonButton
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar comprobante"
                >
                  <IonIcon slot="icon-only" icon={closeOutline} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent className="bg-white">
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
                <img
                  src={UNIVERSITY_SEAL_URL}
                  alt="Escudo universitario"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-slate-900">
                    {INSTITUTION_NAME}
                  </p>
                  <p className="text-xs text-slate-600">{student.faculty}</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                    Transacción N.º {receipt.receiptCode}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Estudiante</dt>
                  <dd className="font-medium text-slate-900">
                    {student.fullName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Legajo / DNI</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {student.legajo} · {student.dni}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-500">Propuesta Formativa</dt>
                  <dd className="font-medium text-slate-900">
                    {student.career} ({student.planCode})
                  </dd>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                  <dt className="text-xs text-slate-500">Actividad Académica</dt>
                  <dd className="font-semibold text-slate-900">
                    <span className="font-mono text-sky-800 mr-2">
                      {receipt.subjectCode}
                    </span>
                    {receipt.subjectName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {receipt.detailLabel}
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {receipt.detailValue}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {receipt.secondaryLabel}
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {receipt.secondaryValue}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Movimiento</dt>
                  <dd
                    className={`font-semibold ${
                      receipt.actionType === 'Alta'
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {receipt.actionType === 'Alta'
                      ? 'Inscripción Confirmada'
                      : 'Baja Registrada'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    Fecha y Hora de Registro
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-700 text-xs">
                    {receipt.timestamp}
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-slate-500 pt-3 border-t border-slate-100 leading-relaxed">
                Este comprobante tiene validez administrativa dentro del sistema
                Nexo Campus. Conserve el código de transacción para eventuales
                reclamos en Dirección de Alumnos.
              </p>
            </div>
          </IonContent>

          <IonFooter className="ion-no-border no-print">
            <IonToolbar className="border-t border-slate-200 px-4">
              <div className="flex items-center justify-end gap-2 py-1">
                <IonButton
                  type="button"
                  fill="outline"
                  size="small"
                  color="medium"
                  onClick={() => window.print()}
                  className="normal-case text-xs"
                >
                  <IonIcon slot="start" icon={printOutline} />
                  Imprimir
                </IonButton>
                <IonButton
                  type="button"
                  size="small"
                  onClick={onClose}
                  className="normal-case text-xs font-semibold"
                >
                  Aceptar
                </IonButton>
              </div>
            </IonToolbar>
          </IonFooter>
        </>
      )}
    </IonModal>
  );
}

interface DigitalCredentialModalProps {
  open: boolean;
  student: StudentProfile;
  approvedCount: number;
  onClose: () => void;
}

export function DigitalCredentialModal({
  open,
  student,
  approvedCount,
  onClose,
}: DigitalCredentialModalProps) {
  return (
    <IonModal isOpen={open} onDidDismiss={onClose}>
      <IonHeader className="ion-no-border no-print">
        <IonToolbar className="border-b border-slate-200 px-2">
          <IonTitle className="font-display text-base font-semibold text-slate-900">
            Libreta Universitaria Digital
          </IonTitle>
          <IonButtons slot="end">
            <IonButton
              type="button"
              onClick={onClose}
              aria-label="Cerrar libreta digital"
            >
              <IonIcon slot="icon-only" icon={closeOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="bg-white">
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <img
                src={UNIVERSITY_SEAL_URL}
                alt="Escudo"
                referrerPolicy="no-referrer"
                className="w-10 h-10 object-contain"
              />
              <div>
                <p className="font-display text-sm font-bold text-slate-900">
                  {INSTITUTION_NAME}
                </p>
                <p className="text-xs text-slate-500">Credencial Estudiantil</p>
              </div>
            </div>
            <span className="text-xs font-medium text-emerald-700">
              {student.regularityStatus}
            </span>
          </div>

          <div className="flex items-start gap-4">
            <img
              src={student.avatarUrl}
              alt={student.fullName}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-lg object-cover border border-slate-200 shrink-0"
            />
            <div className="space-y-1 min-w-0">
              <p className="font-display text-base font-bold text-slate-900">
                {student.fullName}
              </p>
              <p className="text-xs text-slate-600">{student.career}</p>
              <p className="text-xs text-slate-500 font-mono tabular-nums pt-1">
                Legajo: {student.legajo} · DNI: {student.dni}
              </p>
              <p className="text-xs text-slate-500">
                {student.campus} · Cohorte {student.cohort}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-center">
            <div>
              <p className="text-xs text-slate-500">Aprobadas</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-slate-900">
                {approvedCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Plan</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-slate-900">
                2023
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Validez</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-slate-900">
                03/2027
              </p>
            </div>
          </div>
        </div>
      </IonContent>

      <IonFooter className="ion-no-border no-print">
        <IonToolbar className="border-t border-slate-200 px-4">
          <div className="flex justify-end gap-2 py-1">
            <IonButton
              type="button"
              fill="outline"
              size="small"
              color="medium"
              onClick={() => window.print()}
              className="normal-case text-xs"
            >
              <IonIcon slot="start" icon={printOutline} />
              Imprimir
            </IonButton>
            <IonButton
              type="button"
              size="small"
              onClick={onClose}
              className="normal-case text-xs font-semibold"
            >
              Cerrar
            </IonButton>
          </div>
        </IonToolbar>
      </IonFooter>
    </IonModal>
  );
}
