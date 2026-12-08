// Importar el hook encargado de administrar los usuarios.
import { useUsers } from '../../hooks/useUsers';

// Importar la tabla especializada de usuarios.
import UsersTable from '../../components/users/UsersTable';

// Importar el componente reutilizable de paginación.
import Pagination from '../../components/common/Pagination';


/**
 * ==========================================================
 * COMPONENTE: Users
 * ==========================================================
 *
 * Página administrativa encargada de:
 *
 * - Consultar usuarios desde Laravel.
 * - Mostrar los registros en una tabla.
 * - Administrar la paginación.
 * - Cambiar la cantidad de registros por página.
 * - Mostrar estados de carga y errores.
 */
function Users() {

    /*
    |--------------------------------------------------------------------------
    | Obtener información del hook
    |--------------------------------------------------------------------------
    */

    const {

        // Registros recuperados desde Laravel.
        users,

        // Indica si existe una petición en ejecución.
        loading,

        // Mensaje de error de la consulta.
        error,

        // Información de paginación retornada por Laravel.
        pagination,

        // Parámetros actuales de consulta.
        filters,

        // Función para actualizar el listado.
        reload,

        // Función para cambiar de página.
        changePage,

        // Función para cambiar la cantidad de registros.
        changePerPage,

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

                {/* Este botón se habilitará durante el CRUD. */}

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

                {/* Encabezado de la tarjeta */}

                <div className="card-header bg-white py-3">

                    <div className="d-flex flex-wrap
                                    justify-content-between
                                    align-items-center gap-2">

                        <h2 className="h5 mb-0">

                            <i className="bi bi-people me-2" />

                            Listado de usuarios

                        </h2>

                        {/* Actualizar los registros sin recargar
                            completamente el navegador. */}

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


                {/* ==========================================
                    CONTENIDO PRINCIPAL
                    ========================================== */}

                <div className="card-body">

                    {/* ==================================
                        FILTROS DE BÚSQUEDA
                        ================================== */}

                    <div className="row g-3 mb-4">

                        {/* Campo de búsqueda.
                            Se habilitará en el siguiente paso. */}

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


                        {/* Filtro por estado.
                            Se habilitará en el siguiente paso. */}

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


                        {/* ==================================
                            REGISTROS POR PÁGINA
                            ================================== */}

                        <div className="col-12 col-md-3">

                            <label
                                htmlFor="user-per-page"
                                className="form-label"
                            >
                                Registros por página
                            </label>

                            {/* El valor se obtiene directamente
                                de los filtros del hook useUsers. */}

                            <select
                                id="user-per-page"
                                className="form-select"
                                value={filters.per_page}
                                onChange={(event) =>
                                    changePerPage(
                                        Number(event.target.value)
                                    )
                                }
                                disabled={loading}
                            >

                                <option value="10">
                                    10
                                </option>

                                <option value="25">
                                    25
                                </option>

                                <option value="50">
                                    50
                                </option>

                                <option value="100">
                                    100
                                </option>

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

                            {/* Permite ejecutar nuevamente
                                la petición que presentó un error. */}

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
                        TABLA DE USUARIOS
                        ================================== */}

                    {/* Mostrar la tabla únicamente cuando:
                        - La consulta haya finalizado.
                        - No existan errores.
                        - Existan registros disponibles. */}

                    {!loading && !error && users.length > 0 && (

                        <UsersTable users={users} />

                    )}

                </div>


                {/* ==========================================
                    CONTROLES DE PAGINACIÓN
                    ========================================== */}

                {/* Mostrar los controles cuando la consulta
                    haya finalizado correctamente. */}

                {!loading && !error && (

                    <div className="card-footer bg-white py-3">

                        <Pagination
                            pagination={pagination}
                            onPageChange={changePage}
                            disabled={loading}
                        />

                    </div>

                )}

            </div>

        </div>

    );

}

export default Users;