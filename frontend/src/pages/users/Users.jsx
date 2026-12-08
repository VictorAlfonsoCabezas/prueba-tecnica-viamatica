// Importamos nuestro hook personalizado.
// Este hook administra las consultas, estados,
// errores, filtros y paginación de usuarios.

import { useUsers } from '../../hooks/useUsers';
import UsersTable from '../../components/users/UsersTable';


/**
 * ==========================================================
 * CONFIGURACIÓN DE ESTADOS DE USUARIOS
 * ==========================================================
 *
 * Los valores corresponden a los estados
 * definidos en nuestro modelo User de Laravel.
 */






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



                    {/* Mostrar los usuarios cuando la consulta sea exitosa */}
                    
                    {!loading && !error && users.length > 0 && (

                        <UsersTable users={users} />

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