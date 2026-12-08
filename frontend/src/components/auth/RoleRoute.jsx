import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function RoleRoute({ allowedRoles = [] }) {

    // Obtener el usuario autenticado.
    const { user } = useAuth();

    // Recuperar los roles del usuario.
    const roles = user?.roles ?? [];

    // Comprobar si posee un rol autorizado.
    const authorized = roles.some(role =>

        allowedRoles.includes(role.name) &&
        role.is_active !== false &&
        role.is_active !== 0

    );

    // Mostrar acceso denegado.
    if (!authorized) {

        return (

            <div className="card border-0 shadow-sm">

                <div className="card-body text-center py-5">

                    <i
                        className="bi bi-shield-lock text-danger display-4"
                        aria-hidden="true"
                    />

                    <h2 className="mt-3">

                        Acceso denegado

                    </h2>

                    <p className="text-muted">

                        No tiene permisos para acceder
                        a esta sección del sistema.

                    </p>

                    <Link
                        to="/home"
                        className="btn btn-primary"
                    >

                        <i className="bi bi-house me-2" />

                        Ir al inicio

                    </Link>

                </div>

            </div>

        );
    }

    // Mostrar las rutas hijas autorizadas.
    return <Outlet />;
}

export default RoleRoute;