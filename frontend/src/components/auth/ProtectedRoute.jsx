// Importamos los componentes necesarios de React Router.
import {
    Navigate,
    Outlet,
    useLocation,
} from 'react-router-dom';

// Importamos nuestro hook personalizado.
// Utilizamos llaves porque es una exportación nombrada.
import { useAuth } from '../../hooks/useAuth';

// Importamos nuestro componente reutilizable de carga.
import LoadingScreen from '../common/LoadingScreen';

/**
 * Protege las rutas privadas de la aplicación.
 *
 * Permite el acceso únicamente cuando el usuario
 * se encuentra autenticado.
 */
function ProtectedRoute() {

    // Recuperamos los estados del contexto de autenticación.
    const {
        loading,
        isAuthenticated,
    } = useAuth();

    // Recuperamos la ubicación actual del navegador.
    const location = useLocation();

    // Esperamos mientras Laravel verifica la sesión.
    if (loading) {
        return (
            <LoadingScreen
                message="Verificando sesión..."
            />
        );
    }

    // Si el usuario no está autenticado,
    // lo redireccionamos al formulario de login.
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    // Si está autenticado, mostramos la ruta hija.
    return <Outlet />;
}

// Exportamos nuestro componente.
export default ProtectedRoute;