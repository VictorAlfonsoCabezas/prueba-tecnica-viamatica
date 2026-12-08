// Importamos los hooks necesarios de React.
import {
    useState,
    useEffect,
    useCallback,
    useMemo,
} from 'react';

// Importamos el contexto global de autenticación.
import { AuthContext } from './authContext';

// Importamos el servicio encargado de comunicarse
// con los endpoints de autenticación de Laravel.
import authService from '../services/authService';

// Importamos las funciones encargadas de administrar
// el token de autenticación en sessionStorage.
import {
    getToken,
    setToken,
    removeToken,
} from '../utils/tokenStorage';


/**
 * Proveedor global de autenticación.
 *
 * Responsabilidades:
 *
 * - Iniciar sesión.
 * - Cerrar sesión.
 * - Recuperar sesiones existentes.
 * - Administrar el token de autenticación.
 * - Gestionar sesiones inválidas o expiradas.
 * - Compartir los datos del usuario autenticado.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 */
export function AuthProvider({ children }) {

    /*
    |--------------------------------------------------------------------------
    | Estados de autenticación
    |--------------------------------------------------------------------------
    */

    // Almacena la información del usuario autenticado.
    const [user, setUser] = useState(null);

    // Determinamos el estado inicial de carga dependiendo
    // de si existe un token almacenado en el navegador.
    //
    // Si existe un token, debemos verificar su validez.
    // Si no existe, podemos mostrar directamente el login.
    const [loading, setLoading] = useState(
        () => Boolean(getToken())
    );

    // Almacena los errores relacionados con la sesión.
    const [sessionError, setSessionError] = useState(null);


    /*
    |--------------------------------------------------------------------------
    | Limpiar sesión local
    |--------------------------------------------------------------------------
    */

    /**
     * Elimina la información de autenticación
     * almacenada en el navegador.
     *
     * Esta función no realiza peticiones a Laravel.
     */
    const clearSession = useCallback(() => {

        // Eliminamos el token de sessionStorage.
        removeToken();

        // Eliminamos los datos del usuario autenticado.
        setUser(null);

        // Finalizamos cualquier estado de carga.
        setLoading(false);

    }, []);


    /*
    |--------------------------------------------------------------------------
    | Recuperar sesión manualmente
    |--------------------------------------------------------------------------
    */

    /**
     * Permite verificar nuevamente una sesión existente.
     *
     * Esta función se ejecutará desde eventos de usuario,
     * por ejemplo, un botón para reintentar la conexión.
     *
     * No se ejecutará directamente dentro de useEffect.
     */
    const restoreSession = useCallback(async () => {

        // Limpiamos los mensajes de error anteriores.
        setSessionError(null);

        // Recuperamos el token almacenado.
        const token = getToken();

        // Si no existe un token, no necesitamos
        // realizar una petición al backend.
        if (!token) {

            clearSession();

            return;

        }

        // Activamos el indicador de carga.
        setLoading(true);

        try {

            // Consultamos los datos del usuario autenticado
            // mediante GET /api/me.
            //
            // Axios agregará automáticamente el token Bearer.
            const response = await authService.me();

            // Verificamos que el token no haya cambiado
            // mientras se ejecutaba la petición.
            if (getToken() !== token) {

                return;

            }

            // Actualizamos la información del usuario.
            setUser(response.data);

        } catch (error) {

            // Evitamos modificar una sesión diferente
            // a la que inició esta petición.
            //
            // Axios también puede haber eliminado el token
            // al recibir una respuesta HTTP 401.
            if (getToken() !== token) {

                return;

            }

            // Recuperamos el código HTTP de la respuesta.
            const status = error.response?.status;

            // HTTP 401:
            // El token es inválido, expiró o fue revocado.
            //
            // HTTP 403 en /me:
            // El usuario no puede acceder a su sesión.
            if (status === 401 || status === 403) {

                // Eliminamos la sesión local.
                clearSession();

                // Mostramos el mensaje enviado por Laravel.
                setSessionError(
                    error.response?.data?.message ||
                    'La sesión ya no es válida.'
                );

            } else {

                // Conservamos el token ante problemas
                // temporales de conexión con Laravel.
                //
                // Esto permite reintentar la recuperación
                // sin generar una nueva sesión.
                setUser(null);

                setSessionError(
                    'No fue posible verificar la sesión. ' +
                    'Intente nuevamente.'
                );

            }

        } finally {

            // Finalizamos la carga únicamente si seguimos
            // trabajando con el mismo token o si la sesión
            // fue eliminada.
            if (getToken() === token || !getToken()) {

                setLoading(false);

            }

        }

    }, [clearSession]);


    /*
    |--------------------------------------------------------------------------
    | Iniciar sesión
    |--------------------------------------------------------------------------
    */

    /**
     * Autentica al usuario mediante Laravel.
     *
     * El backend será responsable de:
     *
     * - Validar las credenciales.
     * - Verificar el estado de la cuenta.
     * - Controlar los intentos fallidos.
     * - Verificar si existe una sesión activa.
     * - Generar el token de autenticación.
     *
     * @param {Object} credentials
     * @param {string} credentials.login
     * @param {string} credentials.password
     *
     * @returns {Promise<Object>}
     */
    const login = useCallback(async (credentials) => {

        // Limpiamos los mensajes de sesiones anteriores.
        setSessionError(null);

        // Enviamos las credenciales al servicio
        // de autenticación de Laravel.
        const response = await authService.login({

            // El identificador puede contener
            // un correo electrónico o username.
            //
            // trim() elimina espacios accidentales
            // al inicio y al final del identificador.
            login: credentials.login.trim(),

            // La contraseña debe enviarse exactamente
            // como fue ingresada por el usuario.
            password: credentials.password,

        });

        // Recuperamos los datos de autenticación
        // utilizando la estructura de nuestra API.
        const data = response.data;

        // Verificamos que Laravel haya devuelto
        // un token y los datos del usuario.
        if (
            typeof data?.token !== 'string' ||
            !data.token ||
            !data?.user?.id
        ) {

            throw new Error(
                'La respuesta de autenticación no es válida.'
            );

        }

        // Almacenamos el token generado por Sanctum
        // utilizando nuestro administrador de tokens.
        setToken(data.token);

        // Actualizamos la información del usuario
        // dentro del contexto global.
        setUser(data.user);

        // Finalizamos cualquier estado de carga
        // relacionado con la recuperación de sesión.
        setLoading(false);

        // Retornamos la respuesta completa de Laravel
        // para que el formulario pueda utilizarla.
        return response;

    }, []);


    /*
    |--------------------------------------------------------------------------
    | Cerrar sesión
    |--------------------------------------------------------------------------
    */

    /**
     * Solicita a Laravel el cierre de la sesión activa
     * y la revocación del token de autenticación.
     *
     * Si existe un problema temporal de conexión,
     * conservamos el token para permitir otro intento.
     */
    const logout = useCallback(async () => {

        // Limpiamos los mensajes anteriores.
        setSessionError(null);

        // Recuperamos el token de la sesión actual.
        const token = getToken();

        // Si no existe un token, únicamente
        // limpiamos la información local.
        if (!token) {

            clearSession();

            return;

        }

        try {

            // Solicitamos el cierre de sesión
            // mediante POST /api/logout.
            //
            // Laravel será responsable de finalizar
            // la sesión y revocar el token.
            await authService.logout();

            // Verificamos que seguimos trabajando
            // con la misma sesión.
            if (getToken() === token) {

                // Laravel confirmó el cierre de sesión.
                clearSession();

            }

        } catch (error) {

            // Recuperamos el código HTTP.
            const status = error.response?.status;

            // Si el token cambió o fue eliminado,
            // no modificamos una sesión diferente.
            if (getToken() !== token) {

                return;

            }

            // Si Laravel devuelve HTTP 401,
            // el token ya no es válido.
            if (status === 401) {

                clearSession();

                return;

            }

            // Ante otros errores, conservamos el token
            // para permitir reintentar el cierre de sesión.
            //
            // Esto es importante porque nuestro backend
            // controla las sesiones activas simultáneas.
            setSessionError(
                'No fue posible cerrar la sesión. ' +
                'Intente nuevamente.'
            );

            // Propagamos el error para que el componente
            // que ejecutó logout pueda gestionarlo.
            throw error;

        }

    }, [clearSession]);


    /*
    |--------------------------------------------------------------------------
    | Verificación inicial y eventos de autenticación
    |--------------------------------------------------------------------------
    */

    /**
     * Este efecto se ejecuta cuando se monta
     * nuestro proveedor de autenticación.
     *
     * Responsabilidades:
     *
     * - Escuchar eventos de sesiones inválidas.
     * - Verificar una sesión almacenada.
     * - Ignorar respuestas de efectos anteriores.
     * - Eliminar los eventos cuando se desmonta.
     */
    useEffect(() => {

        // Variable que permite determinar si el efecto
        // continúa activo cuando Laravel responde.
        let active = true;

        /**
         * Función ejecutada cuando nuestro interceptor
         * de Axios detecta un token inválido.
         *
         * El interceptor emite el evento:
         * auth:unauthorized
         */
        const handleUnauthorized = () => {

            // Eliminamos la información de autenticación.
            clearSession();

            // Informamos al usuario que su sesión
            // expiró o dejó de ser válida.
            setSessionError(
                'La sesión ha expirado o no es válida.'
            );

        };

        // Registramos el evento personalizado
        // emitido por nuestro interceptor de Axios.
        window.addEventListener(
            'auth:unauthorized',
            handleUnauthorized
        );

        // Recuperamos el token almacenado.
        const token = getToken();

        // Si existe un token, consultamos directamente
        // su validez mediante el servicio de autenticación.
        //
        // IMPORTANTE:
        //
        // No ejecutamos restoreSession() dentro del efecto.
        // Las actualizaciones de estado se realizan dentro
        // de los callbacks asíncronos de la petición HTTP.
        if (token) {

            authService.me()

                /*
                |--------------------------------------------------------------------------
                | Respuesta exitosa
                |--------------------------------------------------------------------------
                */

                .then((response) => {

                    // Ignoramos respuestas de efectos desmontados
                    // o correspondientes a otra sesión.
                    if (!active || getToken() !== token) {

                        return;

                    }

                    // Actualizamos los datos del usuario
                    // utilizando la respuesta de Laravel.
                    setUser(response.data);

                    // Limpiamos posibles errores anteriores.
                    setSessionError(null);

                })


                /*
                |--------------------------------------------------------------------------
                | Manejo de errores
                |--------------------------------------------------------------------------
                */

                .catch((error) => {

                    // Evitamos actualizar el estado si el efecto
                    // dejó de estar activo o el token cambió.
                    if (!active || getToken() !== token) {

                        return;

                    }

                    // Recuperamos el código HTTP.
                    const status = error.response?.status;

                    // Si el token no es válido o la cuenta
                    // no está habilitada, limpiamos la sesión.
                    if (status === 401 || status === 403) {

                        // Eliminamos el token y el usuario.
                        clearSession();

                        // Mostramos el mensaje del backend.
                        setSessionError(
                            error.response?.data?.message ||
                            'La sesión ya no es válida.'
                        );

                    } else {

                        // Conservamos el token cuando existe
                        // un problema temporal de conexión.
                        setUser(null);

                        setSessionError(
                            'No fue posible verificar la sesión. ' +
                            'Intente nuevamente.'
                        );

                    }

                })


                /*
                |--------------------------------------------------------------------------
                | Finalizar petición
                |--------------------------------------------------------------------------
                */

                .finally(() => {

                    // Finalizamos el indicador de carga
                    // únicamente si el efecto sigue activo
                    // y corresponde a la sesión consultada.
                    if (
                        active &&
                        (getToken() === token || !getToken())
                    ) {

                        setLoading(false);

                    }

                });

        }

        /**
         * Función de limpieza del efecto.
         *
         * Se ejecuta cuando React desmonta el componente
         * o vuelve a ejecutar el efecto.
         */
        return () => {

            // Invalidamos las respuestas pendientes.
            active = false;

            // Eliminamos el evento registrado anteriormente.
            window.removeEventListener(
                'auth:unauthorized',
                handleUnauthorized
            );

        };

    }, [clearSession]);


    /*
    |--------------------------------------------------------------------------
    | Estado de autenticación
    |--------------------------------------------------------------------------
    */

    // Consideramos que existe una sesión autenticada
    // cuando tenemos información del usuario recuperada
    // correctamente desde Laravel.
    //
    // El usuario se elimina cuando se invalida la sesión.
    // Laravel continuará validando el token en cada
    // petición hacia los endpoints protegidos.
    const isAuthenticated = Boolean(user);


    /*
    |--------------------------------------------------------------------------
    | Información compartida mediante el contexto
    |--------------------------------------------------------------------------
    */

    // Utilizamos useMemo para mantener una referencia
    // estable del objeto compartido.
    //
    // El objeto se actualizará cuando cambie
    // alguna de sus dependencias.
    const value = useMemo(() => ({

        // Información del usuario autenticado.
        user,

        // Estado de carga de la sesión.
        loading,

        // Mensaje de error relacionado con la sesión.
        sessionError,

        // Indicador de autenticación.
        isAuthenticated,

        // Función para iniciar sesión.
        login,

        // Función para cerrar sesión.
        logout,

        // Función para recuperar manualmente la sesión.
        restoreSession,

    }), [

        user,
        loading,
        sessionError,
        isAuthenticated,
        login,
        logout,
        restoreSession,

    ]);


    /*
    |--------------------------------------------------------------------------
    | Renderizar el proveedor de autenticación
    |--------------------------------------------------------------------------
    */

    // Todos los componentes hijos tendrán acceso
    // a los estados y funciones de autenticación
    // mediante nuestro hook personalizado useAuth.
    return (

        <AuthContext.Provider value={value}>

            {children}

        </AuthContext.Provider>

    );

}