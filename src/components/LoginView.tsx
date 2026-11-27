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
  checkmarkCircleOutline,
  lockClosedOutline,
  logInOutline,
  mailOutline,
  personAddOutline,
  schoolOutline,
} from 'ionicons/icons';
import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  INSTITUTION_NAME,
  UNIVERSITY_SEAL_URL,
  fetchCareers,
  fetchUsuarioById,
  registerUserAccount,
} from '../services/academicService';
import { DEMO_USERS, mockAuthenticateUser } from '../services/mockAcademicData';
import { Career, StudentProfile } from '../types/academic';

interface LoginViewProps {
  onLoginSuccess: (profile: StudentProfile) => void;
}

type AuthTab = 'login' | 'register';

export function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [careers, setCareers] = useState<Career[]>([]);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Registration state
  const [regRole, setRegRole] = useState<'alumno' | 'docente'>('alumno');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regDni, setRegDni] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCareer, setRegCareer] = useState(
    'Ingeniería en Sistemas de Información',
  );
  const [regCampus, setRegCampus] = useState('Campus Central');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    void fetchCareers().then((list) => {
      setCareers(list);
      if (list.length > 0) {
        setRegCareer(list[0].name);
        setRegCampus(list[0].campus);
      }
    });
  }, []);

  const handleDemoLogin = (demoUser: StudentProfile) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    sessionStorage.setItem('nexo_demo_user_id', demoUser.id);
    onLoginSuccess(demoUser);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Ingresá tu correo institucional y contraseña.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setLoading(true);
      try {
        const profile = mockAuthenticateUser(cleanEmail, password);
        sessionStorage.setItem('nexo_demo_user_id', profile.id);
        onLoginSuccess(profile);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'No se pudo iniciar sesión en modo local.',
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user) {
        const rawMsg = (error?.message ?? '').toLowerCase();
        if (rawMsg.includes('invalid login credentials')) {
          throw new Error(
            'Credenciales inválidas. Verificá tu correo y contraseña.',
          );
        }
        if (rawMsg.includes('email not confirmed')) {
          throw new Error(
            'Tu correo aún no fue validado en Supabase Auth. Confirmá el email desde tu casilla, o en Supabase desactivá "Confirm email" (Authentication > Providers > Email) para que la aprobación dependa únicamente del administrador.',
          );
        }
        throw new Error(error?.message ?? 'No se pudo iniciar sesión.');
      }

      const profile = await fetchUsuarioById(
        data.user.id,
        data.user.email ?? cleanEmail,
      );

      if (profile.approvalStatus === 'pendiente') {
        await supabase.auth.signOut();
        throw new Error(
          'Tu cuenta fue registrada pero aún está pendiente de aprobación por el administrador.',
        );
      }
      if (profile.approvalStatus === 'rechazado') {
        await supabase.auth.signOut();
        throw new Error(
          'Tu solicitud de registro fue rechazada o deshabilitada por Administración.',
        );
      }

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

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!regName.trim() || !regEmail.trim() || !regDni.trim() || !regPassword) {
      setErrorMsg('Completá todos los campos obligatorios del formulario.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Las contraseñas ingresadas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await registerUserAccount({
        email: regEmail,
        password: regPassword,
        fullName: regName,
        dni: regDni,
        phone: regPhone,
        rol: regRole,
        career: regCareer,
        campus: regCampus,
      });
      setSuccessMsg(
        `Solicitud enviada para ${regEmail.trim().toLowerCase()}. Un administrador revisará y aprobará tu acceso antes de que puedas iniciar sesión.`,
      );
      setEmail(regEmail.trim().toLowerCase());
      setPassword('');
      setRegName('');
      setRegEmail('');
      setRegDni('');
      setRegPhone('');
      setRegPassword('');
      setRegConfirmPassword('');
      setAuthTab('login');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo enviar la solicitud de registro.',
      );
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
                <p className="text-slate-500">
                  Las nuevas cuentas requieren validación administrativa.
                </p>
              </div>
            </div>

            <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setErrorMsg(null);
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    authTab === 'login'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setErrorMsg(null);
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    authTab === 'register'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Crear cuenta
                </button>
              </div>

              <div className="mb-5">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {authTab === 'login'
                    ? 'Ingresar a Nexo Campus'
                    : 'Solicitar Registro'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {authTab === 'login'
                    ? 'Iniciá sesión con tu correo y contraseña institucional.'
                    : 'Registrate como estudiante o docente para revisión del administrador.'}
                </p>
              </div>

              {!isSupabaseConfigured && authTab === 'login' && (
                <div className="mb-5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <IonIcon
                      icon={alertCircleOutline}
                      className="text-base text-amber-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Modo demostración local activo. Podés iniciar sesión con
                      una cuenta aprobada o probar un perfil directo:
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-6">
                    {DEMO_USERS.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => handleDemoLogin(user)}
                        className="px-2.5 py-1 rounded-md bg-white border border-amber-300 text-amber-950 font-medium hover:bg-amber-100 transition-colors cursor-pointer"
                      >
                        {user.rol === 'alumno'
                          ? 'Alumno'
                          : user.rol === 'docente'
                          ? 'Docente'
                          : 'Admin'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5"
                >
                  <IonIcon
                    icon={checkmarkCircleOutline}
                    className="text-base text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{successMsg}</span>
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

              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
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
                          className="mr-1.5"
                          aria-hidden="true"
                        />
                      )}
                      {loading ? 'Verificando acceso...' : 'Acceder al campus'}
                    </IonButton>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Tipo de cuenta solicitada
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRegRole('alumno')}
                        className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          regRole === 'alumno'
                            ? 'bg-sky-50 border-sky-700 text-sky-900'
                            : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Estudiante
                      </button>
                      <button
                        type="button"
                        onClick={() => setRegRole('docente')}
                        className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          regRole === 'docente'
                            ? 'bg-sky-50 border-sky-700 text-sky-900'
                            : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Docente
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Apellido y Nombre *
                      </label>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Ej: Valentina Gómez"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        DNI *
                      </label>
                      <input
                        type="text"
                        required
                        value={regDni}
                        onChange={(e) => setRegDni(e.target.value)}
                        placeholder="Ej: 44.512.390"
                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Correo electrónico *
                      </label>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="nombre@campus.edu.ar"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Teléfono
                      </label>
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+54 11 5555-0000"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Carrera *
                      </label>
                      <select
                        value={regCareer}
                        onChange={(e) => {
                          const next = e.target.value;
                          setRegCareer(next);
                          const found = careers.find((c) => c.name === next);
                          if (found) setRegCampus(found.campus);
                        }}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                      >
                        {careers.length === 0 ? (
                          <option value="Ingeniería en Sistemas de Información">
                            Ingeniería en Sistemas de Información
                          </option>
                        ) : (
                          careers.map((car) => (
                            <option key={car.id} value={car.name}>
                              {car.name}
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Sede
                      </label>
                      <input
                        type="text"
                        value={regCampus}
                        onChange={(e) => setRegCampus(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Contraseña *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Mín. 6 caracteres"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Confirmar contraseña *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Repetir contraseña"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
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
                          icon={personAddOutline}
                          aria-hidden="true"
                        />
                      )}
                      {loading ? 'Enviando solicitud...' : 'Enviar solicitud de registro'}
                    </IonButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}
