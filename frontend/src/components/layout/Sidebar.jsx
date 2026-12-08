import { NavLink } from 'react-router-dom';
import useMenu from '../../hooks/useMenu';

// Año utilizado en el pie del menú.
const CURRENT_YEAR = new Date().getFullYear();

// Rutas actualmente implementadas en React.
const AVAILABLE_ROUTES = new Set([
    '/home',
    '/dashboard',
    '/users',
]);

function Sidebar({ onNavigate }) {

    // Consultar las opciones autorizadas desde Laravel.
    const {
        menu,
        loading,
        error,
        reload,
    } = useMenu();

    return (

        <aside
            className="admin-sidebar bg-dark text-white
                       d-flex flex-column p-3"
        >

            {/* Encabezado del menú lateral. */}
            <div className="sidebar-brand mb-4">

                <h2 className="h4 fw-bold mb-1">

                    <i className="bi bi-shield-check me-2" />

                    Viamatica

                </h2>

                <small className="text-white-50">
                    Sistema administrativo
                </small>

            </div>

            <hr className="border-secondary" />

            <div className="small text-white-50 mb-3">

                MENÚ PRINCIPAL

            </div>

            {/* Estado de carga. */}
            {loading && (

                <div
                    className="text-white-50 small"
                    role="status"
                >

                    <span
                        className="spinner-border spinner-border-sm me-2"
                        aria-hidden="true"
                    />

                    Cargando menú...

                </div>

            )}

            {/* Error al consultar el menú. */}
            {!loading && error && (

                <div className="small" role="alert">

                    <p className="text-warning">
                        {error}
                    </p>

                    <button
                        type="button"
                        className="btn btn-sm btn-outline-light"
                        onClick={reload}
                    >
                        Reintentar
                    </button>

                </div>

            )}

            {/* Usuario sin opciones autorizadas. */}
            {!loading && !error && menu.length === 0 && (

                <p className="small text-white-50">

                    No tiene opciones de menú asignadas.

                </p>

            )}

            {/* Opciones obtenidas desde la base de datos. */}
            {!loading && !error && (

                <nav
                    className="nav nav-pills flex-column gap-2"
                    aria-label="Menú principal"
                >

                    {menu.map(item => {

                        // Verificar si la página ya existe.
                        const enabled = AVAILABLE_ROUTES.has(
                            item.path
                        );

                        // Los iconos de la base de datos
                        // no incluyen el prefijo bi-.
                        const icon = item.icon
                            ? `bi-${item.icon}`
                            : 'bi-circle';

                        return enabled ? (

                            <NavLink
                                key={item.id}
                                to={item.path}
                                end
                                onClick={onNavigate}
                                className={({ isActive }) =>
                                    `nav-link ${
                                        isActive
                                            ? 'active bg-primary text-white'
                                            : 'text-white'
                                    }`
                                }
                            >

                                <i
                                    className={`bi ${icon} me-2`}
                                    aria-hidden="true"
                                />

                                {item.name}

                            </NavLink>

                        ) : (

                            <span
                                key={item.id}
                                className="nav-link text-white-50"
                                aria-disabled="true"
                            >

                                <i
                                    className={`bi ${icon} me-2`}
                                    aria-hidden="true"
                                />

                                {item.name}

                                <small className="ms-2">
                                    Próximamente
                                </small>

                            </span>

                        );

                    })}

                </nav>

            )}

            {/* Pie del menú lateral. */}
            <div className="mt-auto pt-4">

                <hr className="border-secondary" />

                <small className="text-white-50">

                    Viamatica © {CURRENT_YEAR}

                </small>

            </div>

        </aside>

    );
}

export default Sidebar;