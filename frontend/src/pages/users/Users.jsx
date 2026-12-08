// Hook encargado de administrar las consultas.
import { useUsers } from '../../hooks/useUsers';

// Componentes especializados de usuarios.
import UsersFilters from '../../components/users/UsersFilters';
import UsersTable from '../../components/users/UsersTable';

// Componentes reutilizables.
import Pagination from '../../components/common/Pagination';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';


/**
 * Página administrativa de usuarios.
 *
 * Centraliza la comunicación entre
 * los componentes visuales y el hook.
 */
function Users() {

    /*
    |--------------------------------------------------------------------------
    | Obtener información y funciones del hook
    |--------------------------------------------------------------------------
    */

    const {

        // Información de los usuarios.
        users,

        // Estados de la consulta.
        loading,
        error,

        // Errores de validación enviados por Laravel.
        validationErrors,

        // Información de paginación y filtros.
        pagination,
        filters,

        // Recargar el listado.
        reload,

        // Funciones de paginación.
        changePage,
        changePerPage,

        // Funciones de búsqueda.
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


                        {/* Recargar la consulta actual. */}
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

                        <LoadingState
                            message="Consultando usuarios..."
                        />

                    )}


                    {/* ==================================
                        ESTADO DE ERROR
                        ================================== */}

                    {!loading && error && (

                        <ErrorState
                            title="Error al consultar usuarios"
                            message={error}
                            validationErrors={validationErrors}
                            onRetry={reload}
                            loading={loading}
                        />

                    )}


                    {/* ==================================
                        ESTADO SIN RESULTADOS
                        ================================== */}

                    {!loading && !error && users.length === 0 && (

                        <EmptyState
                            title="No se encontraron usuarios"
                            message="No existen registros que coincidan con los criterios seleccionados."
                            icon="bi-search"
                        />

                    )}


                    {/* ==================================
                        TABLA DE USUARIOS
                        ================================== */}

                    {!loading && !error && users.length > 0 && (

                        <UsersTable
                            users={users}
                            sortBy={filters.sort_by}
                            sortDirection={filters.sort_direction}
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