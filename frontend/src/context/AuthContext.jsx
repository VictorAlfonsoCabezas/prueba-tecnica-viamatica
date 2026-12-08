// Importamos los hooks necesarios de React.
import {
    useState,
    useEffect,
    useCallback,
    useMemo,
} from 'react';

// Importamos el contexto de autenticación.
import { AuthContext } from './authContext';

// Importamos los servicios de autenticación.
import authService from '../services/authService';

// Importamos las funciones para administrar
// el token almacenado en el navegador.
import {
    getToken,
    setToken,
    removeToken,
} from '../utils/tokenStorage';


/**
 * Proveedor global de autenticación.
 *
 * Administra el estado de la sesión y permite
 * compartirlo con todos los componentes hijos.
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

    // Indica si estamos verificando la sesión inicial.
    const [loading, setLoading] = useState(true);

    // Almacena errores relacionados con la sesión.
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
     * No realiza peticiones al backend.
     */
    const clearSession = useCallback(() => {

        // Eliminar el token de sessionStorage.
        removeToken();

        // Eliminar la información del usuario.
        setUser(null);

    }, []);


    /*
    |--------------------------------------------------------------------------
    | Recuperar sesión
    |--------------------------------------------------------------------------
    */

    /**
     * Verifica si existe un token almacenado
     * y consulta su validez mediante Laravel.
     *
     * Se utiliza al recargar la aplicación.
     */
    const restoreSession = useCallback(async () => {

        // Activamos el indicador de carga.
        setLoading(true);

        // Limpiamos los errores anteriores.
        setSessionError(null);

        // Recuperamos el token almacenado.
        const token = getToken();

        // Si no existe un token, no necesitamos
        // realizar una petición al backend.
        if (!token) {

            setUser(null);
            setLoading(false);

            return;

        }

        try {

            // Consultamos los datos del usuario
            // mediante GET /api/me.
            const response = await authService.me();

            // Verificamos que el token no haya cambiado
            // mientras se ejecutaba la petición.
            if (getToken() === token) {

                // Laravel devuelve el usuario
                // dentro de la propiedad data.
                setUser(response.data);

            }

        } catch (error) {

            // Evitamos modificar una sesión diferente
            // a la que inició esta petición.
            if (getToken() !== token) {
                return;
            }

            // Recuperamos el código HTTP.
            const status = error.response?.status;

            // Una respuesta 401 indica que la sesión
            // ya no es válida.
            //
            // Un 403 en /me indica que el usuario
            // no puede acceder a su sesión.
            if (status === 401 || status === 403) {

                clearSession();

                setSessionError(
                    error.response?.data?.message ||
                    'La sesión ya no es válida.'
                );

            } else {

                // Si Laravel está temporalmente apagado
                // o existe un problema de conexión,
                // conservamos el token para reintentar.
                setUser(null);

                setSessionError(
                    'No fue posible verificar la sesión. ' +
                    'Intente nuevamente.'
                );

            }

        } finally {

            // Finalizamos el proceso de verificación.
            setLoading(false);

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
     * @param {Object} credentials
     * @returns {Promise<Object>}
     */
    const login = useCallback(async (credentials) => {

        // Limpiamos mensajes de sesiones anteriores.
        setSessionError(null);

        // Enviamos las credenciales al backend.
        const response = await authService.login({

            // Puede contener un correo o username.
            login: credentials.login.trim(),

            // No modificamos la contraseña ingresada.
            password: credentials.password,

        });

        // Recuperamos los datos de autenticación
        // utilizando la estructura real de Laravel.
        const data = response.data;

        // Verificamos que la respuesta contenga
        // el token y el usuario autenticado.
        if (
            typeof data?.token !== 'string' ||
            !data.token ||
            !data?.user?.id
        ) {

            throw new Error(
                'La respuesta de autenticación no es válida.'
            );

        }

        // Almacenamos el token de Sanctum.
        setToken(data.token);

        // Actualizamos el usuario autenticado.
        setUser(data.user);

        // Retornamos la respuesta para que el formulario
        // pueda utilizar el mensaje de confirmación.
        return response;

    }, []);


    /*
    |--------------------------------------------------------------------------
    | Cerrar sesión
    |--------------------------------------------------------------------------
    */

    /**
     * Solicita a Laravel el cierre de sesión
     * y la revocación del token.
     */
    const logout = useCallback(async () => {

        // Limpiamos los mensajes anteriores.
        setSessionError(null);

        try {

            // Si existe un token, solicitamos
            // el cierre de sesión al backend.
            if (getToken()) {

                await authService.logout();

            }

            // Laravel confirmó el cierre de sesión.
            clearSession();

        } catch (error) {

            // Recuperamos el código HTTP.
            const status = error.response?.status;

            // Si el token ya no es válido,
            // podemos finalizar la sesión local.
            if (status === 401) {

                clearSession();

                return;

            }

            // Si ocurre otro error, conservamos el token.
            //
            // Esto permite reintentar el cierre de sesión
            // sin perder acceso a la sesión registrada.
            setSessionError(
                'No fue posible cerrar la sesión. ' +
                'Intente nuevamente.'
            );

            // Propagamos el error al componente.
            throw error;

        }

    }, [clearSession]);


    /*
    |--------------------------------------------------------------------------
    | Verificación inicial y eventos de autenticación
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        /**
         * Evento emitido por nuestro interceptor Axios
         * cuando Laravel rechaza un token.
         */
        const handleUnauthorized = () => {

            // Limpiar el estado de autenticación.
            clearSession();

            // Informar que la sesión dejó de ser válida.
            setSessionError(
                'La sesión ha expirado o no es válida.'
            );

        };

        // Escuchamos los eventos de sesión inválida.
        window.addEventListener(
            'auth:unauthorized',
            handleUnauthorized
        );

        // Verificamos la sesión al iniciar la aplicación.
        restoreSession();

        // Eliminamos el listener cuando el proveedor
        // deja de estar montado.
        return () => {

            window.removeEventListener(
                'auth:unauthorized',
                handleUnauthorized
            );

        };

    }, [restoreSession, clearSession]);


    /*
    |--------------------------------------------------------------------------
    | Información compartida
    |--------------------------------------------------------------------------
    */

    // Una sesión se considera autenticada en el frontend
    // cuando tenemos un usuario y un token almacenado.
    const isAuthenticated = Boolean(user && getToken());

    // Memorizar el objeto compartido para evitar
    // cambios innecesarios en su referencia.
    const value = useMemo(() => ({

        user,
        loading,
        sessionError,
        isAuthenticated,
        login,
        logout,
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
    | Renderizar el proveedor
    |--------------------------------------------------------------------------
    */

    // Todos los componentes hijos tendrán acceso
    // a la información global de autenticación.
    return (

        <AuthContext.Provider value={value}>

            {children}

        </AuthContext.Provider>

    );

}