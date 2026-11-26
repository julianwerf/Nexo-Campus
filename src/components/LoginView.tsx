import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonPage,
  IonSpinner,
} from '@ionic/react';
import {
  alertCircleOutline,
  lockClosedOutline,
  logInOutline,
  mailOutline,
  schoolOutline,
} from 'ionicons/icons';
import { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  INSTITUTION_NAME,
  UNIVERSITY_SEAL_URL,
  fetchUsuarioById,
} from '../services/academicService';
import { StudentProfile } from '../types/academic';

interface LoginViewProps {
  onLoginSuccess: (profile: StudentProfile) => void;
}

export function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(
        'Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en el entorno para iniciar sesión.',
      );
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Ingresá tu correo institucional y contraseña.');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user) {
        throw new Error(
          error?.message === 'Invalid login credentials'
            ? 'Credenciales inválidas. Verificá tu correo y contraseña.'
            : error?.message ?? 'No se pudo iniciar sesión.',
        );
      }

      // Consultar public.usuarios por id para obtener rol ('alumno', 'docente' o 'admin'), legajo y carrera
      const profile = await fetchUsuarioById(
        data.user.id,
        data.user.email ?? cleanEmail,
      );
      onLoginSuccess(profile);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Ocurrió un error inesperado al autenticar.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="min-h-full flex items-center justify-center py-8 px-4">
          <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5 bg-slate-900 text-white p-8 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center">
                  <img
                    src={UNIVERSITY_SEAL_URL}
                    alt="Escudo Nexo Campus"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <IonIcon
                    icon={schoolOutline}
                    className="text-sky-900 text-2xl hidden"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-sky-300 tracking-wide">
                    Sistema de Gestión Académica
                  </p>
                  <h1 className="font-display text-2xl font-bold text-white mt-1 text-balance">
                    Nexo Campus
                  </h1>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Plataforma universitaria unificada para autogestión
                  estudiantil, actas docentes y administración académica.
                </p>
              </div>

              <div className="pt-6 border-t border-slate-800 text-xs text-slate-400 space-y-1.5">
                <p className="font-medium text-slate-200">{INSTITUTION_NAME}</p>
                <p>Acceso por rol: Alumno · Docente · Administración</p>
              </div>
            </div>

            <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
              <div className="mb-6">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Ingresar a Nexo Campus
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Iniciá sesión con tu correo y contraseña institucional.
                </p>
              </div>

              {!isSupabaseConfigured && (
                <div className="mb-5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                  <IonIcon
                    icon={alertCircleOutline}
                    className="text-base text-amber-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Configurá <code className="font-mono">VITE_SUPABASE_URL</code>{' '}
                    y <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>{' '}
                    en tus variables de entorno para habilitar la conexión.
                  </span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5"
                >
                  <IonIcon
                    icon={alertCircleOutline}
                    className="text-base text-red-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Correo institucional
                  </label>
                  <div className="flex items-center gap-2 px-3 border border-slate-300 rounded-lg bg-white focus-within:border-sky-700 focus-within:ring-2 focus-within:ring-sky-700/20">
                    <IonIcon
                      icon={mailOutline}
                      className="text-slate-400 text-base shrink-0"
                      aria-hidden="true"
                    />
                    <IonInput
                      id="login-email"
                      type="email"
                      value={email}
                      onIonInput={(e) => setEmail(String(e.detail.value ?? ''))}
                      placeholder="nombre@campus.edu.ar"
                      autocomplete="email"
                      required
                      className="text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Contraseña
                  </label>
                  <div className="flex items-center gap-2 px-3 border border-slate-300 rounded-lg bg-white focus-within:border-sky-700 focus-within:ring-2 focus-within:ring-sky-700/20">
                    <IonIcon
                      icon={lockClosedOutline}
                      className="text-slate-400 text-base shrink-0"
                      aria-hidden="true"
                    />
                    <IonInput
                      id="login-password"
                      type="password"
                      value={password}
                      onIonInput={(e) =>
                        setPassword(String(e.detail.value ?? ''))
                      }
                      placeholder="••••••••"
                      autocomplete="current-password"
                      required
                      className="text-sm"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <IonButton
                    type="submit"
                    expand="block"
                    disabled={loading}
                    className="h-11 font-semibold text-sm normal-case"
                  >
                    {loading ? (
                      <IonSpinner name="crescent" className="w-4 h-4 mr-2" />
                    ) : (
                      <IonIcon
                        slot="start"
                        icon={logInOutline}
                        aria-hidden="true"
                      />
                    )}
                    {loading ? 'Verificando acceso...' : 'Iniciar sesión'}
                  </IonButton>
                </div>
              </form>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}
