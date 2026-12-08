// Importamos los componentes de navegación.
import {
    Navigate,
    Outlet,
} from 'react-router-dom';

// Importamos nuestro contexto de autenticación.
import { useAuth } from '../../hooks/useAuth';

// Importamos el componente de carga.
import LoadingScreen from '../common/LoadingScreen';

/**
 * Controla el acceso a las rutas públicas
 * destinadas a usuarios no autenticados.
 */
function PublicRoute() {

    // Recuperamos el estado de autenticación.
    const {
        loading,
        isAuthenticated,
    } = useAuth();

    // Esperamos mientras se verifica la sesión.
    if (loading) {
        return (
            <LoadingScreen
                message="Verificando sesión..."
            />
        );
    }

    // Si el usuario ya inició sesión,
    // lo enviamos al Dashboard.
    if (isAuthenticated) {
        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    // Si no está autenticado,
    // permitimos visualizar el login.
    return <Outlet />;
}

// Exportamos el componente.
export default PublicRoute;