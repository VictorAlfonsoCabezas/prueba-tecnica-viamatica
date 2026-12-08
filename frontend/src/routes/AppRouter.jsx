// Importamos los componentes necesarios de React Router.
import {
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

// Importamos los protectores de rutas.
import ProtectedRoute from '../components/auth/ProtectedRoute';
import PublicRoute from '../components/auth/PublicRoute';

// Importamos las páginas de nuestra aplicación.
import Login from '../pages/auth/Login';
import Dashboard from '../pages/dashboard/Dashboard';
import NotFound from '../pages/errors/NotFound';


/**
 * Administrador central de rutas de la aplicación.
 *
 * Permite definir las rutas públicas, privadas
 * y las páginas que no existen.
 */
function AppRouter() {

    return (

        <Routes>

            {/* Ruta principal de la aplicación.
                Redireccionamos hacia el Dashboard. */}

            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />


            {/* =========================================
                RUTAS PÚBLICAS
                ========================================= */}

            <Route element={<PublicRoute />}>

                {/* Página de inicio de sesión. */}

                <Route
                    path="/login"
                    element={<Login />}
                />

            </Route>


            {/* =========================================
                RUTAS PRIVADAS
                ========================================= */}

            <Route element={<ProtectedRoute />}>

                {/* Página principal del sistema. */}

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                {/* Aquí agregaremos posteriormente
                    las rutas del módulo de usuarios. */}

            </Route>


            {/* =========================================
                RUTAS NO ENCONTRADAS
                ========================================= */}

            <Route
                path="*"
                element={<NotFound />}
            />

        </Routes>

    );

}

// Exportamos el administrador de rutas.
export default AppRouter;