// Importamos Link para navegar entre páginas
// sin recargar completamente la aplicación.
import { Link } from 'react-router-dom';
// Importamos nuestro hook de autenticación
// para recuperar los datos del usuario.
import { useAuth } from '../../hooks/useAuth';



/**
 * ==========================================================
 * INDICADORES ADMINISTRATIVOS
 * ==========================================================
 *
 * Definimos la configuración visual de los indicadores.
 *
 * Posteriormente los valores serán recuperados
 * desde el backend de Laravel.
 *
 * Utilizamos null para representar información
 * que todavía no ha sido consultada.
 */

const dashboardIndicators = [

    {
        id: 1,
        title: 'Total de usuarios',
        value: null,
        icon: 'bi-people',
        color: 'primary',
    },

    {
        id: 2,
        title: 'Usuarios activos',
        value: null,
        icon: 'bi-person-check',
        color: 'success',
    },

    {
        id: 3,
        title: 'Usuarios inactivos',
        value: null,
        icon: 'bi-person-x',
        color: 'secondary',
    },

    {
        id: 4,
        title: 'Usuarios bloqueados',
        value: null,
        icon: 'bi-lock',
        color: 'danger',
    },

];


/**
 * ==========================================================
 * COMPONENTE: Dashboard
 * ==========================================================
 *
 * Página principal del sistema administrativo.
 *
 * Responsabilidades:
 *
 * - Mostrar indicadores administrativos.
 * - Mostrar información del usuario autenticado.
 * - Presentar accesos rápidos a los módulos.
 *
 * El menú lateral y la barra superior son
 * administrados por AdminLayout.
 */
function Dashboard() {

    /*
    |--------------------------------------------------------------------------
    | Contexto de autenticación
    |--------------------------------------------------------------------------
    */

    // Recuperamos la información del usuario
    // que inició sesión en el sistema.

    const { user } = useAuth();


    /*
    |--------------------------------------------------------------------------
    | Renderizado del Dashboard
    |--------------------------------------------------------------------------
    */

    return (

        <div className="container-fluid px-0">


            {/* =========================================
                ENCABEZADO DE LA PÁGINA
                ========================================= */}

            <div className="mb-4">

                <h1 className="h3 fw-bold mb-1">

                    Dashboard

                </h1>

                <p className="text-muted mb-0">

                    Bienvenido al sistema administrativo Viamatica.

                </p>

            </div>


            {/* =========================================
                INDICADORES ADMINISTRATIVOS
                ========================================= */}

            <div className="row g-3 mb-4">

                {dashboardIndicators.map((indicator) => (

                    <div
                        key={indicator.id}
                        className="col-12 col-sm-6 col-xl-3"
                    >

                        <div className="card h-100">

                            <div className="card-body p-4">

                                <div className="d-flex
                                                justify-content-between
                                                align-items-start gap-2">

                                    {/* Información del indicador. */}

                                    <div>

                                        <p className="text-muted
                                                      small mb-2">

                                            {indicator.title}

                                        </p>

                                        <h2 className="h3 fw-bold mb-1">

                                            {indicator.value ?? '—'}

                                        </h2>

                                    </div>


                                    {/* Icono dinámico del indicador. */}

                                    <div
                                        className={`
                                            rounded-3
                                            p-3
                                            bg-${indicator.color}
                                            bg-opacity-10
                                            text-${indicator.color}
                                        `}
                                    >

                                        <i
                                            className={`
                                                bi
                                                ${indicator.icon}
                                                fs-4
                                            `}
                                            aria-hidden="true"
                                        />

                                    </div>

                                </div>


                                {/* Estado de la información. */}

                                <small className="text-muted">

                                    Pendiente de integración

                                </small>

                            </div>

                        </div>

                    </div>

                ))}

            </div>


            {/* =========================================
                INFORMACIÓN Y ACCESOS RÁPIDOS
                ========================================= */}

            <div className="row g-4">


                {/* =====================================
                    INFORMACIÓN DE LA SESIÓN
                    ===================================== */}

                <div className="col-12 col-lg-7">

                    <div className="card h-100">

                        <div className="card-header bg-white py-3">

                            <h2 className="h6 fw-semibold mb-0">

                                <i className="bi bi-person-circle me-2" />

                                Información de la sesión

                            </h2>

                        </div>

                        <div className="card-body p-4">


                            {/* Estado de autenticación. */}

                            <div
                                className="alert alert-success"
                                role="status"
                            >

                                <i className="bi bi-shield-check me-2" />

                                Sesión autenticada correctamente.

                            </div>


                            {/* Información del usuario. */}

                            <div className="row g-3">

                                <div className="col-12 col-md-6">

                                    <small className="text-muted">

                                        Identificador

                                    </small>

                                    <div className="fw-semibold">

                                        {user?.id ?? 'No disponible'}

                                    </div>

                                </div>


                                <div className="col-12 col-md-6">

                                    <small className="text-muted">

                                        Nombre de usuario

                                    </small>

                                    <div className="fw-semibold">

                                        {user?.username ?? 'No disponible'}

                                    </div>

                                </div>


                                <div className="col-12">

                                    <small className="text-muted">

                                        Nombre completo

                                    </small>

                                    <div className="fw-semibold">

                                        {user?.name ?? 'No disponible'}

                                    </div>

                                </div>


                                <div className="col-12">

                                    <small className="text-muted">

                                        Correo electrónico

                                    </small>

                                    <div className="fw-semibold text-break">

                                        {user?.email ?? 'No disponible'}

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>


                {/* =====================================
                    ACCESOS RÁPIDOS
                    ===================================== */}

                <div className="col-12 col-lg-5">

                    <div className="card h-100">

                        <div className="card-header bg-white py-3">

                            <h2 className="h6 fw-semibold mb-0">

                                <i className="bi bi-grid me-2" />

                                Accesos rápidos

                            </h2>

                        </div>

                        <div className="card-body p-4">


                            {/* Acceso al módulo de usuarios.
                                Se habilitará cuando exista
                                la ruta correspondiente. */}

                            <Link
                                to="/users"
                                className="btn btn-outline-primary
                                           w-100 text-start p-3"
                            >

                                <div className="d-flex
                                                align-items-center gap-3">

                                    <i className="bi bi-people fs-3" />

                                    <div className="flex-grow-1">

                                        <div className="fw-semibold">

                                            Administración de usuarios

                                        </div>

                                        <small className="d-block">

                                            Crear, consultar y actualizar
                                            usuarios.

                                        </small>

                                    </div>

                                    <i className="bi bi-chevron-right" />

                                </div>

                            </Link>


                            <p className="text-muted small mt-3 mb-0">

                                Accede al módulo de administración
                                de usuarios del sistema.
                                                        
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}


// Exportamos la página para utilizarla
// desde nuestro administrador de rutas.
export default Dashboard;