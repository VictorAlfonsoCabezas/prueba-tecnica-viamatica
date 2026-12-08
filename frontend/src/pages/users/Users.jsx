// Importamos nuestro hook personalizado.
// Este hook administra las consultas, estados,
// errores, filtros y paginación de usuarios.

import { useUsers } from '../../hooks/useUsers';


/**
 * ==========================================================
 * CONFIGURACIÓN DE ESTADOS DE USUARIOS
 * ==========================================================
 *
 * Los valores corresponden a los estados
 * definidos en nuestro modelo User de Laravel.
 */

const USER_STATUS = {

    ACTIVE: {

        label: 'Activo',

        className: 'bg-success',

    },

    INACTIVE: {

        label: 'Inactivo',

        className: 'bg-secondary',

    },

    LOCKED: {

        label: 'Bloqueado',

        className: 'bg-danger',

    },

};


/**
 * ==========================================================
 * FORMATEAR FECHAS
 * ==========================================================
 *
 * Convierte las fechas ISO 8601 de Laravel
 * en fechas legibles para el usuario.
 */

function formatDate(value) {

    // Si no existe una fecha, mostramos un guion.

    if (!value) {

        return '—';

    }


    const date = new Date(value);


    // Verificamos que la fecha sea válida.

    if (Number.isNaN(date.getTime())) {

        return '—';

    }


    // Formateamos la fecha utilizando
    // la configuración regional de Ecuador.

    return date.toLocaleString('es-EC', {

        day: '2-digit',

        month: '2-digit',

        year: 'numeric',

        hour: '2-digit',

        minute: '2-digit',

        hour12: false,

        timeZone: 'America/Guayaquil',

    });

}


/**
 * ==========================================================
 * COMPONENTE: Users
 * ==========================================================
 *
 * Página administrativa encargada de mostrar
 * los usuarios recuperados desde Laravel.
 */

function Users() {

    /*
    |--------------------------------------------------------------------------
    | Obtener información del hook
    |--------------------------------------------------------------------------
    */

    const {

        users,

        loading,

        error,

        pagination,

        reload,

    } = useUsers();


    /*
    |--------------------------------------------------------------------------
    | Renderizar la página
    |--------------------------------------------------------------------------
    */

    return (

        <div className="container-fluid px-0">


            {/* ==========================================
                ENCABEZADO DE LA PÁGINA
                ========================================== */}

            <div className="d-flex flex-wrap
                            justify-content-between
                            align-items-center gap-3 mb-4">

                <div>

                    <h1 className="h3 mb-1">

                        Usuarios

                    </h1>

                    <p className="text-muted mb-0">

                        Administración de usuarios del sistema.

                    </p>

                </div>


                {/* Habilitaremos este botón
                    cuando implementemos el CRUD. */}

                <button
                    type="button"
                    className="btn btn-primary"
                    disabled
                >

                    <i className="bi bi-person-plus me-2" />

                    Nuevo usuario

                </button>

            </div>


            {/* ==========================================
                TARJETA PRINCIPAL
                ========================================== */}

            <div className="card border-0 shadow-sm">


                {/* Encabezado de la tarjeta. */}

                <div className="card-header bg-white py-3">

                    <div className="d-flex flex-wrap
                                    justify-content-between
                                    align-items-center gap-2">

                        <h2 className="h5 mb-0">

                            <i className="bi bi-people me-2" />

                            Listado de usuarios

                        </h2>


                        {/* Recargar la información
                            sin actualizar el navegador. */}

                        <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={reload}
                            disabled={loading}
                        >

                            <i className="bi bi-arrow-clockwise me-2" />

                            Actualizar

                        </button>

                    </div>

                </div>


                <div className="card-body">


                    {/* ==================================
                        FILTROS DE BÚSQUEDA
                        ================================== */}

                    {/* Los filtros permanecen deshabilitados
                        hasta la fase correspondiente. */}

                    <div className="row g-3 mb-4">

                        <div className="col-12 col-md-6">

                            <label
                                htmlFor="user-search"
                                className="form-label"
                            >

                                Buscar usuario

                            </label>

                            <div className="input-group">

                                <span className="input-group-text">

                                    <i className="bi bi-search" />

                                </span>

                                <input
                                    id="user-search"
                                    type="text"
                                    className="form-control"
                                    placeholder="Nombre, usuario, correo o identificación"
                                    disabled
                                />

                            </div>

                        </div>


                        <div className="col-12 col-md-3">

                            <label
                                htmlFor="user-status"
                                className="form-label"
                            >

                                Estado

                            </label>

                            <select
                                id="user-status"
                                className="form-select"
                                disabled
                            >

                                <option value="">

                                    Todos

                                </option>

                                <option value="ACTIVE">

                                    Activo

                                </option>

                                <option value="INACTIVE">

                                    Inactivo

                                </option>

                                <option value="LOCKED">

                                    Bloqueado

                                </option>

                            </select>

                        </div>


                        <div className="col-12 col-md-3">

                            <label
                                htmlFor="user-per-page"
                                className="form-label"
                            >

                                Registros por página

                            </label>

                            <select
                                id="user-per-page"
                                className="form-select"
                                defaultValue="10"
                                disabled
                            >

                                <option value="10">10</option>

                                <option value="25">25</option>

                                <option value="50">50</option>

                                <option value="100">100</option>

                            </select>

                        </div>

                    </div>


                    {/* ==================================
                        ESTADO DE CARGA
                        ================================== */}

                    {loading && (

                        <div
                            className="text-center py-5"
                            role="status"
                        >

                            <div className="spinner-border
                                            text-primary mb-3" />

                            <p className="text-muted mb-0">

                                Consultando usuarios...

                            </p>

                        </div>

                    )}


                    {/* ==================================
                        ESTADO DE ERROR
                        ================================== */}

                    {!loading && error && (

                        <div
                            className="alert alert-danger"
                            role="alert"
                        >

                            <h6 className="alert-heading">

                                <i className="bi bi-exclamation-triangle me-2" />

                                Error al consultar usuarios

                            </h6>

                            <p className="mb-3">

                                {error}

                            </p>

                            <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={reload}
                            >

                                <i className="bi bi-arrow-clockwise me-2" />

                                Reintentar

                            </button>

                        </div>

                    )}


                    {/* ==================================
                        ESTADO SIN REGISTROS
                        ================================== */}

                    {!loading && !error && users.length === 0 && (

                        <div className="text-center py-5">

                            <i className="bi bi-people
                                          display-4 text-muted" />

                            <h5 className="mt-3">

                                No se encontraron usuarios

                            </h5>

                            <p className="text-muted mb-0">

                                No existen registros disponibles.

                            </p>

                        </div>

                    )}


                    {/* ==================================
                        TABLA DE USUARIOS REALES
                        ================================== */}

                    {!loading && !error && users.length > 0 && (

                        <div className="table-responsive">

                            <table className="table table-hover
                                              align-middle mb-0">

                                <thead className="table-light">

                                    <tr>

                                        <th scope="col">ID</th>

                                        <th scope="col">Nombre</th>

                                        <th scope="col">Usuario</th>

                                        <th scope="col">Identificación</th>

                                        <th scope="col">Correo electrónico</th>

                                        <th scope="col">Roles</th>

                                        <th scope="col">Estado</th>

                                        <th scope="col">Último acceso</th>

                                        <th
                                            scope="col"
                                            className="text-center"
                                        >

                                            Acciones

                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {users.map((user) => {

                                        // Recuperamos la configuración
                                        // visual del estado del usuario.

                                        const status =
                                            USER_STATUS[user.status] ?? {

                                                label: 'Desconocido',

                                                className: 'bg-secondary',

                                            };


                                        return (

                                            <tr key={user.id}>


                                                {/* Identificador. */}

                                                <td>

                                                    {user.id}

                                                </td>


                                                {/* Nombre completo. */}

                                                <td>

                                                    <div className="fw-semibold">

                                                        {user.name}

                                                    </div>

                                                </td>


                                                {/* Nombre de usuario. */}

                                                <td>

                                                    {user.username}

                                                </td>


                                                {/* Datos de la relación person. */}

                                                <td>

                                                    {user.person?.identification ?? '—'}

                                                </td>


                                                {/* Correo electrónico. */}

                                                <td>

                                                    {user.email}

                                                </td>


                                                {/* Roles asociados. */}

                                                <td>

                                                    <div className="d-flex
                                                                    flex-wrap gap-1">

                                                        {user.roles?.length > 0

                                                            ? user.roles.map((role) => (

                                                                <span
                                                                    key={role.id}
                                                                    className="badge bg-light
                                                                               text-dark border"
                                                                >

                                                                    {role.name}

                                                                </span>

                                                            ))

                                                            : (

                                                                <span className="text-muted">

                                                                    Sin rol

                                                                </span>

                                                            )

                                                        }

                                                    </div>

                                                </td>


                                                {/* Estado de la cuenta. */}

                                                <td>

                                                    <span className={`badge ${status.className}`}>

                                                        {status.label}

                                                    </span>

                                                </td>


                                                {/* Fecha del último acceso. */}

                                                <td className="text-nowrap">

                                                    {formatDate(user.last_login_at)}

                                                </td>


                                                {/* Acciones CRUD.
                                                    Se habilitarán posteriormente. */}

                                                <td className="text-center">

                                                    <div className="btn-group btn-group-sm">

                                                        <button
                                                            type="button"
                                                            className="btn btn-outline-info"
                                                            title="Consultar usuario"
                                                            aria-label="Consultar usuario"
                                                            disabled
                                                        >

                                                            <i className="bi bi-eye" />

                                                        </button>


                                                        <button
                                                            type="button"
                                                            className="btn btn-outline-primary"
                                                            title="Editar usuario"
                                                            aria-label="Editar usuario"
                                                            disabled
                                                        >

                                                            <i className="bi bi-pencil-square" />

                                                        </button>


                                                        <button
                                                            type="button"
                                                            className="btn btn-outline-danger"
                                                            title="Eliminar usuario"
                                                            aria-label="Eliminar usuario"
                                                            disabled
                                                        >

                                                            <i className="bi bi-trash" />

                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        );

                                    })}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>


                {/* ======================================
                    INFORMACIÓN DE PAGINACIÓN
                    ====================================== */}

                {!loading && !error && (

                    <div className="card-footer bg-white py-3">

                        <div className="d-flex flex-wrap
                                        justify-content-between
                                        align-items-center gap-2">

                            <small className="text-muted">

                                {pagination.total > 0

                                    ? `Mostrando ${pagination.from} al ${pagination.to} de ${pagination.total} usuarios`

                                    : 'Total: 0 usuarios'

                                }

                            </small>


                            <small className="text-muted">

                                Página {pagination.current_page}
                                {' de '}
                                {pagination.last_page}

                            </small>

                        </div>

                    </div>

                )}

            </div>

        </div>

    );

}


export default Users;