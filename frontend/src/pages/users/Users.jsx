// Hook encargado de administrar las consultas.
import { useUsers } from '../../hooks/useUsers';

// Componentes especializados del módulo.
import UsersFilters from '../../components/users/UsersFilters';
import UsersTable from '../../components/users/UsersTable';

// Componente reutilizable de paginación.
import Pagination from '../../components/common/Pagination';


/**
 * Página administrativa de usuarios.
 */
function Users() {

    /*
    |--------------------------------------------------------------------------
    | Obtener información y funciones del hook
    |--------------------------------------------------------------------------
    */

    const {

        users,
        loading,
        error,
        pagination,
        filters,
        reload,

        // Funciones de paginación.
        changePage,
        changePerPage,

        // Funciones de búsqueda y filtros.
        applyFilters,
        resetFilters,

        // Función de ordenamiento.
        changeSort,

    } = useUsers();


    return (

        <div className="container-fluid px-0">

            {/* ==========================================
                ENCABEZADO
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

                {/* Se habilitará durante el CRUD. */}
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

                <div className="card-header bg-white py-3">

                    <div className="d-flex flex-wrap
                                    justify-content-between
                                    align-items-center gap-2">

                        <h2 className="h5 mb-0">

                            <i className="bi bi-people me-2" />

                            Listado de usuarios

                        </h2>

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

                    <UsersFilters
                        filters={filters}
                        loading={loading}
                        onApplyFilters={applyFilters}
                        onResetFilters={resetFilters}
                        onPerPageChange={changePerPage}
                    />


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
                        ESTADO SIN RESULTADOS
                        ================================== */}

                    {!loading && !error && users.length === 0 && (

                        <div className="text-center py-5">

                            <i className="bi bi-search
                                          display-4 text-muted" />

                            <h5 className="mt-3">

                                No se encontraron usuarios

                            </h5>

                            <p className="text-muted mb-0">

                                No existen registros que coincidan
                                con los criterios seleccionados.

                            </p>

                        </div>

                    )}


                    {/* ==================================
                        TABLA CON ORDENAMIENTO
                        ================================== */}

                    {!loading && !error && users.length > 0 && (

                        <UsersTable
                            users={users}

                            // Columna ordenada actualmente.
                            sortBy={filters.sort_by}

                            // Dirección del ordenamiento.
                            sortDirection={filters.sort_direction}

                            // Función que cambia el orden.
                            onSort={changeSort}

                            loading={loading}
                        />

                    )}

                </div>


                {/* ==========================================
                    PAGINACIÓN
                    ========================================== */}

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