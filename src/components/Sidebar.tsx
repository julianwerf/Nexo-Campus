import {
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
} from '@ionic/react';
import {
  bookOutline,
  calendarOutline,
  clipboardOutline,
  documentTextOutline,
  gitNetworkOutline,
  homeOutline,
  layersOutline,
  logOutOutline,
  peopleOutline,
  ribbonOutline,
  schoolOutline,
} from 'ionicons/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  INSTITUTION_NAME,
  UNIVERSITY_SEAL_URL,
} from '../services/academicService';
import { StudentProfile, WorkspaceViewMode } from '../types/academic';

interface SidebarProps {
  contentId: string;
  viewMode: WorkspaceViewMode;
  onChangeViewMode: (mode: WorkspaceViewMode) => void;
  profile: StudentProfile;
  pendingApprovalsCount?: number;
  onLogout: () => void;
}

const STUDENT_NAV = [
  { path: '/inicio', label: 'Inicio Académico', icon: homeOutline },
  { path: '/cursadas', label: 'Inscripción a Cursadas', icon: bookOutline },
  { path: '/examenes', label: 'Exámenes Finales', icon: calendarOutline },
  { path: '/historia', label: 'Historia Académica', icon: documentTextOutline },
  { path: '/plan', label: 'Plan y Correlativas', icon: gitNetworkOutline },
  { path: '/tramites', label: 'Trámites y Certificados', icon: ribbonOutline },
];

const GESTION_NAV = [
  { path: '/gestion/actas', label: 'Actas y Calificaciones', icon: clipboardOutline },
  { path: '/gestion/oferta', label: 'Comisiones y Mesas', icon: layersOutline },
  { path: '/gestion/carreras', label: 'Carreras y Planes', icon: schoolOutline },
  { path: '/gestion/padron', label: 'Usuarios y Aprobaciones', icon: peopleOutline },
];

const ROLE_LABELS: Record<StudentProfile['rol'], string> = {
  alumno: 'Rol Alumno',
  docente: 'Rol Docente',
  admin: 'Rol Administración',
};

export function Sidebar({
  contentId,
  viewMode,
  onChangeViewMode,
  profile,
  pendingApprovalsCount = 0,
  onLogout,
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const canSwitchModes = profile.rol === 'admin';
  const visibleGestionNav =
    profile.rol === 'docente'
      ? GESTION_NAV.filter(
          (item) =>
            item.path !== '/gestion/padron' &&
            item.path !== '/gestion/carreras',
        )
      : GESTION_NAV;

  const navItems = viewMode === 'alumno' ? STUDENT_NAV : visibleGestionNav;

  return (
    <IonMenu contentId={contentId} type="overlay" className="no-print">
      <IonContent className="bg-white">
        <div className="flex flex-col h-full bg-white">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
              <img
                src={UNIVERSITY_SEAL_URL}
                alt="Escudo Nexo Campus"
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <IonIcon
                icon={schoolOutline}
                className="text-sky-800 text-lg hidden"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-slate-900 truncate">
                Nexo Campus
              </p>
              <p className="text-xs text-slate-500 truncate">
                {INSTITUTION_NAME}
              </p>
            </div>
          </div>

          {canSwitchModes && (
            <div className="px-4 pt-4 pb-3 border-b border-slate-100">
              <p className="text-[11px] font-medium text-slate-500 mb-2 px-1">
                Entorno activo
              </p>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    onChangeViewMode('gestion');
                    navigate('/gestion/actas');
                  }}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'gestion'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bedelía
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeViewMode('alumno');
                    navigate('/inicio');
                  }}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'alumno'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Vista Alumno
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-2 py-3">
            <p className="px-3 pb-1.5 text-[11px] font-medium text-slate-500">
              {viewMode === 'alumno'
                ? 'Portal del Estudiante'
                : 'Gestión Académica'}
            </p>
            <IonList lines="none" className="bg-transparent p-0 space-y-0.5">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <IonMenuToggle key={item.path} autoHide={false}>
                    <IonItem
                      button
                      detail={false}
                      routerLink={item.path}
                      routerDirection="root"
                      style={
                        isActive
                          ? {
                              '--background': '#f0f9ff',
                              '--color': '#0c4a6e',
                            }
                          : {
                              '--background': 'transparent',
                              '--color': '#475569',
                            }
                      }
                      className="rounded-lg mx-1 text-sm"
                    >
                      <IonIcon
                        slot="start"
                        icon={item.icon}
                        className={`text-lg mr-2.5 ${
                          isActive ? 'text-sky-700' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <IonLabel className="text-sm">
                        <span className="flex items-center justify-between gap-2">
                          <span>{item.label}</span>
                          {item.path === '/gestion/padron' &&
                            pendingApprovalsCount > 0 && (
                              <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                {pendingApprovalsCount}
                              </span>
                            )}
                        </span>
                      </IonLabel>
                    </IonItem>
                  </IonMenuToggle>
                );
              })}
            </IonList>
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50/80 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {profile.fullName}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {ROLE_LABELS[profile.rol]}
                  {profile.rol === 'alumno' ? ` · Leg. ${profile.legajo}` : ''}
                </p>
              </div>
            </div>

            <IonButton
              type="button"
              fill="outline"
              size="small"
              expand="block"
              color="medium"
              onClick={onLogout}
              className="normal-case text-xs font-medium"
            >
              <IonIcon slot="start" icon={logOutOutline} aria-hidden="true" />
              Cerrar sesión
            </IonButton>
          </div>
        </div>
      </IonContent>
    </IonMenu>
  );
}
