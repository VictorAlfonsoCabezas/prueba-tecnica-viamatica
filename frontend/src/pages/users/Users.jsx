import { useState } from 'react';

// Hook de usuarios.
import { useUsers } from '../../hooks/useUsers';

// Componentes de usuarios.
import UsersFilters from '../../components/users/UsersFilters';
import UsersTable from '../../components/users/UsersTable';
import CreateUserForm from '../../components/users/CreateUserForm';

// Componentes reutilizables.
import Pagination from '../../components/common/Pagination';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

function Users() {

    // Controlar la visualización del formulario.
    const [showCreateForm, setShowCreateForm] = useState(false);

    // Mensaje de operación exitosa.
    const [successMessage, setSuccessMessage] = useState('');

    // Obtener información y funciones del hook.
    const {
        users,
        loading,
        error,
        validationErrors,
        pagination,
        filters,
        reload,
        changePage,
        changePerPage,
        applyFilters,
        resetFilters,
        changeSort,
    } = useUsers();

    // Abrir el formulario de registro.
    const handleCreate = () => {

        setSuccessMessage('');
        setShowCreateForm(true);

    };

    // Cerrar el formulario después de registrar.
    const handleCreateSuccess = (response) => {

        setShowCreateForm(false);

        setSuccessMessage(
            response.message ?? 'Usuario creado correctamente.'
        );

        // Actualizar el listado de usuarios.
        reload();

    };

    return (

        <div className="container-fluid px-0">

            {/* Encabezado de la página. */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <h1 className="h3 mb-1">
                        Usuarios
                    </h1>

                    <p className="text-muted mb-0">
                        Administración de usuarios del sistema.
                    </p>

                </div>

                {/* Botón para crear usuarios. */}
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleCreate}
                    disabled={showCreateForm}
                >

                    <i className="bi bi-person-plus me-2" />

                    Nuevo usuario

                </button>

            </div>

            {/* Mensaje de operación exitosa. */}
            {successMessage && (

                <div
                    className="alert alert-success alert-dismissible"
                    role="status"
                >

                    <i className="bi bi-check-circle me-2" />

                    {successMessage}

                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Cerrar mensaje"
                        onClick={() => setSuccessMessage('')}
                    />

                </div>

            )}

            {/* Formulario de creación de usuarios. */}
            {showCreateForm && (

                <CreateUserForm
                    onSuccess={handleCreateSuccess}
                    onCancel={() => setShowCreateForm(false)}
                />

            )}

            {/* Tarjeta principal del listado. */}
            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white py-3">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">

                        <h2 className="h5 mb-0">

                            <i className="bi bi-people me-2" />

                            Listado de usuarios

                        </h2>

                        {/* Actualizar listado. */}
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

                    {/* Filtros de búsqueda. */}
                    <UsersFilters
                        filters={filters}
                        loading={loading}
                        onApplyFilters={applyFilters}
                        onResetFilters={resetFilters}
                        onPerPageChange={changePerPage}
                    />

                    {/* Estado de carga. */}
                    {loading && (

                        <LoadingState
                            message="Consultando usuarios..."
                        />

                    )}

                    {/* Estado de error. */}
                    {!loading && error && (

                        <ErrorState
                            title="Error al consultar usuarios"
                            message={error}
                            validationErrors={validationErrors}
                            onRetry={reload}
                            loading={loading}
                        />

                    )}

                    {/* Estado sin resultados. */}
                    {!loading && !error && users.length === 0 && (

                        <EmptyState
                            title="No se encontraron usuarios"
                            message="No existen registros que coincidan con los criterios seleccionados."
                            icon="bi-search"
                        />

                    )}

                    {/* Tabla de usuarios. */}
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

                {/* Paginación. */}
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