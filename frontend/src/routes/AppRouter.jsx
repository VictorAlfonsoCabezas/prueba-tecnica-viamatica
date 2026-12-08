// Importamos los componentes necesarios de React Router.
import {
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

// Importamos los protectores de rutas.
import ProtectedRoute from '../components/auth/ProtectedRoute';
import PublicRoute from '../components/auth/PublicRoute';

// Importamos el layout administrativo.
import AdminLayout from '../layouts/AdminLayout';

// Importamos las páginas de nuestra aplicación.
import Login from '../pages/auth/Login';
import Dashboard from '../pages/dashboard/Dashboard';
// Importamos el módulo de administración de usuarios.
import Users from '../pages/users/Users';
import NotFound from '../pages/errors/NotFound';


/**
 * ==========================================================
 * COMPONENTE: AppRouter
 * ==========================================================
 *
 * Administrador central de rutas de la aplicación.
 *
 * Responsabilidades:
 *
 * - Administrar las rutas públicas.
 * - Administrar las rutas privadas.
 * - Proteger las páginas administrativas.
 * - Integrar el layout administrativo.
 * - Gestionar las rutas inexistentes.
 */
function AppRouter() {

    return (

        <Routes>

            {/* =========================================
                RUTA PRINCIPAL
                ========================================= */}

            {/* Redireccionamos la ruta raíz
                hacia el Dashboard. */}

            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />


            {/* =========================================
                RUTAS PÚBLICAS
                ========================================= */}

            {/* Estas rutas están disponibles para
                usuarios que no han iniciado sesión. */}

            <Route element={<PublicRoute />}>

                <Route
                    path="/login"
                    element={<Login />}
                />

            </Route>


            {/* =========================================
                RUTAS PRIVADAS
                ========================================= */}

            {/* Primero verificamos que el usuario
                tenga una sesión autenticada. */}

            <Route element={<ProtectedRoute />}>


                {/* =====================================
                    LAYOUT ADMINISTRATIVO
                    ===================================== */}

                {/* Todas las rutas dentro de este grupo
                    compartirán el Sidebar, Navbar
                    y Footer del AdminLayout. */}

                <Route element={<AdminLayout />}>


                    {/* Página principal del sistema. */}

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />


                    {/* Módulo de administración de usuarios. */}

                    <Route
                        path="/users"
                        element={<Users />}
                    />


                </Route>

            </Route>


            {/* =========================================
                RUTAS NO ENCONTRADAS
                ========================================= */}

            {/* Capturamos cualquier ruta que no
                se encuentre registrada. */}

            <Route
                path="*"
                element={<NotFound />}
            />

        </Routes>

    );

}


// Exportamos el administrador de rutas.
export default AppRouter;