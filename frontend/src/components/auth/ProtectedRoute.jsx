/**
 * ==========================================================
 * COMPONENTE: ProtectedRoute
 * ==========================================================
 *
 * Componente encargado de controlar el acceso a las rutas
 * privadas de nuestra aplicación React.
 *
 * Responsabilidades:
 *
 * 1. Consultar el contexto global de autenticación.
 * 2. Esperar mientras se verifica la sesión del usuario.
 * 3. Redireccionar al login si no existe una sesión válida.
 * 4. Permitir el acceso a las páginas privadas cuando
 *    el usuario se encuentra autenticado.
 *
 * Este componente controla la navegación del frontend.
 * La autorización real de los servicios corresponde
 * al backend desarrollado en Laravel.
 * ==========================================================
 */

// Importamos los componentes de navegación de React Router.
import {
    Navigate,
    Outlet,
    useLocation,
} from 'react-router-dom';

// Importamos nuestro hook personalizado de autenticación.
import useAuth from '../../hooks/useAuth';

// Importamos el componente reutilizable de carga.
import LoadingScreen from '../common/LoadingScreen';


function ProtectedRoute() {

    /**
     * Obtenemos los estados de autenticación desde
     * nuestro contexto global.
     *
     * isAuthenticated:
     * Indica si el usuario posee una sesión autenticada.
     *
     * isLoading:
     * Indica si todavía se está verificando la sesión.
     */
    const {
        isAuthenticated,
        isLoading,
    } = useAuth();


    /**
     * Recuperamos la ubicación actual del navegador.
     *
     * Esto permite conocer la página que el usuario
     * intentaba visitar antes de ser redireccionado.
     */
    const location = useLocation();


    /**
     * ======================================================
     * CASO 1: VERIFICACIÓN DE SESIÓN
     * ======================================================
     *
     * Mientras se consulta el estado de autenticación,
     * mostramos nuestro componente LoadingScreen.
     *
     * Esto evita redireccionamientos prematuros al login
     * cuando el usuario actualiza el navegador con F5.
     */
    if (isLoading) {

        return (

            <LoadingScreen
                title="Viamatica"
                message="Verificando sesión..."
                description="Estamos comprobando sus credenciales de acceso."
                fullScreen={true}
            />

        );

    }


    /**
     * ======================================================
     * CASO 2: USUARIO NO AUTENTICADO
     * ======================================================
     *
     * Si el usuario no posee una sesión válida,
     * lo redireccionamos a la página de inicio de sesión.
     */
    if (!isAuthenticated) {

        return (

            <Navigate
                to="/login"
                replace
                state={{
                    from: location,
                }}
            />

        );

    }


    /**
     * ======================================================
     * CASO 3: USUARIO AUTENTICADO
     * ======================================================
     *
     * Si el usuario posee una sesión válida, permitimos
     * que React Router renderice la ruta hija solicitada.
     *
     * Outlet representa el contenido de las rutas
     * privadas definidas dentro de ProtectedRoute.
     */
    return <Outlet />;

}


/**
 * Exportamos el componente para utilizarlo posteriormente
 * dentro de nuestro administrador central de rutas.
 */
export default ProtectedRoute;