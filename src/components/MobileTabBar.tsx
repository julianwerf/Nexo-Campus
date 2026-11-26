import { IonFooter, IonIcon, IonLabel, IonTabBar, IonTabButton } from '@ionic/react';
import {
  bookOutline,
  calendarOutline,
  clipboardOutline,
  documentTextOutline,
  homeOutline,
  layersOutline,
  peopleOutline,
} from 'ionicons/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { StudentProfile, WorkspaceViewMode } from '../types/academic';

interface MobileTabBarProps {
  viewMode: WorkspaceViewMode;
  profile: StudentProfile;
}

export function MobileTabBar({ viewMode, profile }: MobileTabBarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <IonFooter className="md:hidden no-print border-t border-slate-200 bg-white">
      <IonTabBar className="h-14 border-0">
        {viewMode === 'alumno' ? (
          <>
            <IonTabButton
              tab="inicio"
              selected={location.pathname === '/inicio'}
              onClick={() => navigate('/inicio')}
              className="min-h-[44px]"
            >
              <IonIcon icon={homeOutline} />
              <IonLabel className="text-[10px]">Inicio</IonLabel>
            </IonTabButton>
            <IonTabButton
              tab="cursadas"
              selected={location.pathname === '/cursadas'}
              onClick={() => navigate('/cursadas')}
              className="min-h-[44px]"
            >
              <IonIcon icon={bookOutline} />
              <IonLabel className="text-[10px]">Cursadas</IonLabel>
            </IonTabButton>
            <IonTabButton
              tab="examenes"
              selected={location.pathname === '/examenes'}
              onClick={() => navigate('/examenes')}
              className="min-h-[44px]"
            >
              <IonIcon icon={calendarOutline} />
              <IonLabel className="text-[10px]">Finales</IonLabel>
            </IonTabButton>
            <IonTabButton
              tab="historia"
              selected={location.pathname === '/historia'}
              onClick={() => navigate('/historia')}
              className="min-h-[44px]"
            >
              <IonIcon icon={documentTextOutline} />
              <IonLabel className="text-[10px]">Analítico</IonLabel>
            </IonTabButton>
          </>
        ) : (
          <>
            <IonTabButton
              tab="actas"
              selected={location.pathname === '/gestion/actas'}
              onClick={() => navigate('/gestion/actas')}
              className="min-h-[44px]"
            >
              <IonIcon icon={clipboardOutline} />
              <IonLabel className="text-[10px]">Actas</IonLabel>
            </IonTabButton>
            <IonTabButton
              tab="oferta"
              selected={location.pathname === '/gestion/oferta'}
              onClick={() => navigate('/gestion/oferta')}
              className="min-h-[44px]"
            >
              <IonIcon icon={layersOutline} />
              <IonLabel className="text-[10px]">Oferta</IonLabel>
            </IonTabButton>
            {profile.rol === 'admin' && (
              <IonTabButton
                tab="padron"
                selected={location.pathname === '/gestion/padron'}
                onClick={() => navigate('/gestion/padron')}
                className="min-h-[44px]"
              >
                <IonIcon icon={peopleOutline} />
                <IonLabel className="text-[10px]">Padrón</IonLabel>
              </IonTabButton>
            )}
          </>
        )}
      </IonTabBar>
    </IonFooter>
  );
}
