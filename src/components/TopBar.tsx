import {
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonToolbar,
} from '@ionic/react';
import { idCardOutline, logOutOutline } from 'ionicons/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { StudentProfile, WorkspaceViewMode } from '../types/academic';

interface TopBarProps {
  viewMode: WorkspaceViewMode;
  profile: StudentProfile;
  onOpenCredential: () => void;
  onLogout: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/inicio': 'Inicio Académico',
  '/cursadas': 'Inscripción a Cursadas',
  '/examenes': 'Exámenes Finales',
  '/historia': 'Historia Académica',
  '/plan': 'Plan y Correlativas',
  '/tramites': 'Trámites y Certificados',
  '/gestion/actas': 'Actas y Calificaciones',
  '/gestion/oferta': 'Comisiones y Mesas',
  '/gestion/carreras': 'Carreras y Planes',
  '/gestion/padron': 'Usuarios y Aprobaciones',
};

export function TopBar({
  viewMode,
  profile,
  onOpenCredential,
  onLogout,
}: TopBarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle =
    ROUTE_TITLES[location.pathname] ??
    (viewMode === 'alumno' ? 'Inicio Académico' : 'Actas y Calificaciones');

  return (
    <IonHeader className="ion-no-border no-print">
      <IonToolbar className="border-b border-slate-200 px-2 sm:px-4">
        <IonButtons slot="start">
          <IonMenuButton className="md:hidden text-slate-700" />
        </IonButtons>

        <div className="flex items-center justify-between gap-4 py-1">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="hidden sm:inline text-slate-500 whitespace-nowrap shrink-0">
              Nexo Campus
            </span>
            <span
              className="hidden sm:inline text-slate-300"
              aria-hidden="true"
            >
              /
            </span>
            <span className="font-display font-semibold text-slate-900 truncate">
              {currentTitle}
            </span>
          </div>

          <nav
            className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600"
            aria-label="Accesos rápidos"
          >
            {viewMode === 'alumno' ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/cursadas')}
                  className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    location.pathname === '/cursadas'
                      ? 'text-sky-800 font-semibold'
                      : ''
                  }`}
                >
                  Cursadas
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/examenes')}
                  className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    location.pathname === '/examenes'
                      ? 'text-sky-800 font-semibold'
                      : ''
                  }`}
                >
                  Mesas Finales
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/historia')}
                  className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    location.pathname === '/historia'
                      ? 'text-sky-800 font-semibold'
                      : ''
                  }`}
                >
                  Analítico
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/plan')}
                  className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    location.pathname === '/plan'
                      ? 'text-sky-800 font-semibold'
                      : ''
                  }`}
                >
                  Correlativas
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/gestion/actas')}
                  className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    location.pathname === '/gestion/actas'
                      ? 'text-sky-800 font-semibold'
                      : ''
                  }`}
                >
                  Actas
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/gestion/oferta')}
                  className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    location.pathname === '/gestion/oferta'
                      ? 'text-sky-800 font-semibold'
                      : ''
                  }`}
                >
                  Comisiones
                </button>
                {profile.rol === 'admin' && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('/gestion/carreras')}
                      className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        location.pathname === '/gestion/carreras'
                          ? 'text-sky-800 font-semibold'
                          : ''
                      }`}
                    >
                      Carreras
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/gestion/padron')}
                      className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        location.pathname === '/gestion/padron'
                          ? 'text-sky-800 font-semibold'
                          : ''
                      }`}
                    >
                      Usuarios
                    </button>
                  </>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {viewMode === 'alumno' ? (
              <IonButton
                type="button"
                size="small"
                onClick={onOpenCredential}
                className="normal-case font-semibold text-xs whitespace-nowrap"
              >
                <IonIcon
                  slot="start"
                  icon={idCardOutline}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Libreta Digital</span>
                <span className="sm:hidden">Libreta</span>
              </IonButton>
            ) : (
              <IonButton
                type="button"
                size="small"
                fill="outline"
                color="medium"
                onClick={onLogout}
                className="normal-case font-medium text-xs whitespace-nowrap md:hidden"
              >
                <IonIcon slot="start" icon={logOutOutline} aria-hidden="true" />
                Salir
              </IonButton>
            )}
          </div>
        </div>
      </IonToolbar>
    </IonHeader>
  );
}
