import {
  IonButton,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import {
  checkmarkCircleOutline,
  documentTextOutline,
  printOutline,
} from 'ionicons/icons';
import { useState } from 'react';
import {
  INSTITUTION_NAME,
  UNIVERSITY_SEAL_URL,
} from '../services/academicService';
import {
  AcademicRecordEntry,
  CertificateRequest,
  CertificateType,
  CourseEnrollment,
  StudentProfile,
  Subject,
} from '../types/academic';
import { computeAcademicStats } from '../utils/correlatives';

interface CertificatesViewProps {
  student: StudentProfile;
  subjects: Subject[];
  records: AcademicRecordEntry[];
  courseEnrollments: CourseEnrollment[];
  certificates: CertificateRequest[];
  onRequestCertificate: (
    type: CertificateType,
    recipient: string,
  ) => Promise<CertificateRequest>;
}

const CERTIFICATE_OPTIONS: CertificateType[] = [
  'Constancia de Alumno Regular',
  'Certificado Analítico Parcial',
  'Constancia de Examen Final',
  'Certificado de Porcentaje de Carrera',
];

export function CertificatesView({
  student,
  subjects,
  records,
  courseEnrollments,
  certificates,
  onRequestCertificate,
}: CertificatesViewProps) {
  const [selectedType, setSelectedType] = useState<CertificateType>(
    'Constancia de Alumno Regular',
  );
  const [recipient, setRecipient] = useState('A quien corresponda');
  const [submitting, setSubmitting] = useState(false);
  const [activePreview, setActivePreview] = useState<CertificateRequest | null>(
    certificates[0] ?? null,
  );

  const stats = computeAcademicStats(subjects, records, courseEnrollments);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await onRequestCertificate(
        selectedType,
        recipient.trim() || 'A quien corresponda',
      );
      setActivePreview(created);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 space-y-6 no-print">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h1 className="font-display text-lg font-bold text-slate-900">
              Solicitar Constancia o Certificado
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Emisión digital instantánea con código de verificación institucional.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Tipo de documento
                </label>
                <div className="border border-slate-300 rounded-lg px-3 bg-white">
                  <IonSelect
                    interface="popover"
                    value={selectedType}
                    onIonChange={(e) =>
                      setSelectedType(e.detail.value as CertificateType)
                    }
                    className="text-sm w-full"
                  >
                    {CERTIFICATE_OPTIONS.map((opt) => (
                      <IonSelectOption key={opt} value={opt}>
                        {opt}
                      </IonSelectOption>
                    ))}
                  </IonSelect>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Para ser presentado ante
                </label>
                <div className="border border-slate-300 rounded-lg px-3 bg-white">
                  <IonInput
                    type="text"
                    value={recipient}
                    onIonInput={(e) => setRecipient(String(e.detail.value ?? ''))}
                    placeholder="Ej: ANSES, Empleador, Obra Social..."
                    className="text-sm"
                  />
                </div>
              </div>

              <IonButton
                type="submit"
                expand="block"
                disabled={submitting}
                className="normal-case text-xs font-semibold h-10"
              >
                {submitting ? 'Emitiendo...' : 'Emitir Certificado Digital'}
              </IonButton>
            </form>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Certificados Emitidos ({certificates.length})
              </h2>
            </div>

            {certificates.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Aún no emitiste certificados digitales.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {certificates.map((cert) => {
                  const isSelected = activePreview?.id === cert.id;
                  return (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => setActivePreview(cert)}
                      className={`w-full text-left px-6 py-4 transition-colors cursor-pointer ${
                        isSelected ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-sky-800 font-medium">
                          {cert.verificationCode}
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <IonIcon
                            icon={checkmarkCircleOutline}
                            className="text-sm"
                            aria-hidden="true"
                          />
                          {cert.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1">
                        {cert.type}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Ante: {cert.recipient} · {cert.requestedAt}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className="xl:col-span-7">
          {activePreview ? (
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 no-print">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <IonIcon
                    icon={documentTextOutline}
                    className="text-base text-sky-800"
                    aria-hidden="true"
                  />
                  <span>Vista previa del documento oficial</span>
                </div>
                <IonButton
                  type="button"
                  size="small"
                  onClick={() => window.print()}
                  className="normal-case text-xs font-semibold"
                >
                  <IonIcon slot="start" icon={printOutline} aria-hidden="true" />
                  Imprimir / PDF
                </IonButton>
              </div>

              <div className="p-8 sm:p-10 space-y-6 text-slate-900">
                <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-300">
                  <div className="flex items-center gap-4">
                    <img
                      src={UNIVERSITY_SEAL_URL}
                      alt="Escudo institucional"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-contain shrink-0"
                    />
                    <div>
                      <p className="font-display text-base font-bold uppercase tracking-wide text-slate-900">
                        {INSTITUTION_NAME}
                      </p>
                      <p className="text-xs text-slate-600">{student.faculty}</p>
                      <p className="text-xs text-slate-500">
                        Departamento de Alumnos y Registro Académico
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs font-mono tabular-nums text-slate-600">
                    <p>{activePreview.folio}</p>
                    <p className="text-slate-900 font-semibold mt-0.5">
                      {activePreview.verificationCode}
                    </p>
                  </div>
                </div>

                <div className="text-center py-2">
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide text-slate-900">
                    {activePreview.type}
                  </h2>
                </div>

                <div className="text-sm leading-relaxed text-slate-800 space-y-4">
                  <p>
                    La Secretaría Académica de la{' '}
                    <strong>{student.faculty}</strong> certifica que{' '}
                    <strong>{student.fullName}</strong>, Documento Nacional de
                    Identidad N.º{' '}
                    <span className="font-mono tabular-nums">
                      {student.dni}
                    </span>{' '}
                    y Legajo Universitario N.º{' '}
                    <span className="font-mono tabular-nums">
                      {student.legajo}
                    </span>
                    , reviste el carácter de{' '}
                    <strong>{student.regularityStatus}</strong> en la carrera{' '}
                    <strong>{student.career}</strong> ({student.planCode}),
                    cohorte{' '}
                    <span className="font-mono tabular-nums">
                      {student.cohort}
                    </span>
                    .
                  </p>

                  {activePreview.type === 'Certificado Analítico Parcial' ||
                  activePreview.type ===
                    'Certificado de Porcentaje de Carrera' ? (
                    <p>
                      A la fecha de emisión de la presente, el/la estudiante
                      registra un total de{' '}
                      <strong className="font-mono tabular-nums">
                        {stats.approvedCount}
                      </strong>{' '}
                      asignaturas aprobadas sobre{' '}
                      <strong className="font-mono tabular-nums">
                        {stats.totalSubjects}
                      </strong>{' '}
                      del plan vigente ({stats.progressPercent}% de avance), con
                      un promedio general sin aplazos de{' '}
                      <strong className="font-mono tabular-nums">
                        {stats.avgWithoutFails.toFixed(2)}
                      </strong>
                      .
                    </p>
                  ) : (
                    <p>
                      Se deja constancia de que mantiene su regularidad
                      académica vigente para el Ciclo Lectivo 2026 en{' '}
                      {student.campus}.
                    </p>
                  )}

                  <p>
                    A solicitud de la parte interesada y para ser presentado ante{' '}
                    <strong>{activePreview.recipient}</strong>, se extiende el
                    presente certificado digital el{' '}
                    <span className="font-mono tabular-nums">
                      {activePreview.requestedAt}
                    </span>
                    .
                  </p>
                </div>

                <div className="pt-8 mt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 text-xs text-slate-600">
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900">
                      Firma Digital Validada · Nexo Campus
                    </p>
                    <p className="font-mono tabular-nums">
                      Código de verificación: {activePreview.verificationCode}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-medium text-slate-900">
                      Secretaría Académica
                    </p>
                    <p>{student.faculty}</p>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
              Seleccioná un certificado emitido o generá uno nuevo para visualizar
              el documento oficial.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
