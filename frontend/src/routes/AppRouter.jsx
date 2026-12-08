import {
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

// Protectores de rutas.
import ProtectedRoute from '../components/auth/ProtectedRoute';
import PublicRoute from '../components/auth/PublicRoute';

// Layout administrativo.
import AdminLayout from '../layouts/AdminLayout';

// Páginas de autenticación.
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

// Páginas administrativas.
import Dashboard from '../pages/dashboard/Dashboard';
import Users from '../pages/users/Users';
import NotFound from '../pages/errors/NotFound';

function AppRouter() {

    return (

        <Routes>

            {/* Ruta principal */}
            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />

            {/* Rutas públicas */}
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

            {/* Rutas protegidas */}
            <Route element={<ProtectedRoute />}>

                <Route element={<AdminLayout />}>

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

            {/* Página no encontrada */}
            <Route
                path="*"
                element={<NotFound />}
            />

        </Routes>
    );
}

export default AppRouter;