import {
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

// Protectores de rutas.
import ProtectedRoute from '../components/auth/ProtectedRoute';
import PublicRoute from '../components/auth/PublicRoute';
import RoleRoute from '../components/auth/RoleRoute';

// Layout principal.
import AdminLayout from '../layouts/AdminLayout';

// Páginas de autenticación.
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

// Páginas del sistema.
import Home from '../pages/home/Home';
import Profile from '../pages/profile/Profile';
import Dashboard from '../pages/dashboard/Dashboard';
import Users from '../pages/users/Users';
import NotFound from '../pages/errors/NotFound';

function AppRouter() {

    return (

        <Routes>

            {/* Página inicial. */}
            <Route
                path="/"
                element={<Navigate to="/home" replace />}
            />

            {/* Rutas públicas. */}
            <Route element={<PublicRoute />}>

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />

            </Route>

            {/* Rutas que requieren autenticación. */}
            <Route element={<ProtectedRoute />}>

                <Route element={<AdminLayout />}>

                    {/* Bienvenida para todos los usuarios. */}
                    <Route
                        path="/home"
                        element={<Home />}
                    />

                    {/* Perfil propio para todos los usuarios. */}
                    <Route
                        path="/profile"
                        element={<Profile />}
                    />

                    {/* Rutas exclusivas del administrador. */}
                    <Route
                        element={
                            <RoleRoute
                                allowedRoles={['ADMIN']}
                            />
                        }
                    >

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/users"
                            element={<Users />}
                        />

                    </Route>

                </Route>

            </Route>

            {/* Página no encontrada. */}
            <Route
                path="*"
                element={<NotFound />}
            />

        </Routes>

    );
}

export default AppRouter;