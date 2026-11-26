import { IonIcon } from '@ionic/react';
import {
  alertCircleOutline,
  bookOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  timeOutline,
} from 'ionicons/icons';

interface StatusTextProps {
  variant:
    | 'aprobada'
    | 'promocion'
    | 'regular'
    | 'cursando'
    | 'desaprobada'
    | 'pendiente'
    | 'abierta'
    | 'cerrada'
    | 'habilitada'
    | 'bloqueada';
  label: string;
}

export function StatusText({ variant, label }: StatusTextProps) {
  switch (variant) {
    case 'aprobada':
    case 'promocion':
    case 'habilitada':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
          <IonIcon icon={checkmarkCircleOutline} className="text-sm shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'regular':
    case 'abierta':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
          <IonIcon icon={timeOutline} className="text-sm shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'cursando':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 whitespace-nowrap">
          <IonIcon icon={bookOutline} className="text-sm shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'desaprobada':
    case 'bloqueada':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
          <IonIcon icon={closeCircleOutline} className="text-sm shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'cerrada':
    case 'pendiente':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap">
          <IonIcon icon={alertCircleOutline} className="text-sm shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
  }
}
