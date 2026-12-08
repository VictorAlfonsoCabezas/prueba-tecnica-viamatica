import { useState } from 'react';

import { useUsers } from '../../hooks/useUsers';

import UsersFilters from '../../components/users/UsersFilters';
import UsersTable from '../../components/users/UsersTable';
import CreateUserForm from '../../components/users/CreateUserForm';
import UserDetails from '../../components/users/UserDetails';
import EditUserForm from '../../components/users/EditUserForm';

import Pagination from '../../components/common/Pagination';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

function Users() {

    // Estados de creación, consulta y edición.
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [editingUserId, setEditingUserId] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');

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

    // Evitar abrir varios formularios simultáneamente.
    const formOpen = showCreateForm || editingUserId !== null;

    // Abrir formulario de creación.
    const handleCreate = () => {

        setSuccessMessage('');
        setSelectedUserId(null);
        setShowCreateForm(true);

    };

    // Registro exitoso.
    const handleCreateSuccess = response => {

        setShowCreateForm(false);

        setSuccessMessage(
            response.message ?? 'Usuario creado correctamente.'
        );

        reload();

    };

    // Consultar usuario.
    const handleView = userId => {

        setSuccessMessage('');
        setSelectedUserId(userId);

    };

    // Abrir formulario de edición.
    const handleEdit = userId => {

        setSuccessMessage('');
        setSelectedUserId(null);
        setEditingUserId(userId);

    };

    // Actualización exitosa.
    const handleEditSuccess = response => {

        setEditingUserId(null);

        setSuccessMessage(
            response.message ?? 'Usuario actualizado correctamente.'
        );

        reload();

    };

    return (

        <div className="container-fluid px-0">

            {/* Encabezado. */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <h1 className="h3 mb-1">
                        Usuarios
                    </h1>

                    <p className="text-muted mb-0">
                        Administración de usuarios del sistema.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleCreate}
                    disabled={formOpen}
                >
                    <i className="bi bi-person-plus me-2" />
                    Nuevo usuario
                </button>

            </div>

            {/* Mensaje exitoso. */}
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

            {/* Formulario de creación. */}
            {showCreateForm && (

                <CreateUserForm
                    onSuccess={handleCreateSuccess}
                    onCancel={() => setShowCreateForm(false)}
                />

            )}

            {/* Consulta individual. */}
            {selectedUserId !== null && (

                <UserDetails
                    key={selectedUserId}
                    userId={selectedUserId}
                    onClose={() => setSelectedUserId(null)}
                />

            )}

            {/* Formulario de edición. */}
            {editingUserId !== null && (

                <EditUserForm
                    key={editingUserId}
                    userId={editingUserId}
                    onSuccess={handleEditSuccess}
                    onCancel={() => setEditingUserId(null)}
                />

            )}

            {/* Listado de usuarios. */}
            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white py-3">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">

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

                    <UsersFilters
                        filters={filters}
                        loading={loading}
                        onApplyFilters={applyFilters}
                        onResetFilters={resetFilters}
                        onPerPageChange={changePerPage}
                    />

                    {loading && (

                        <LoadingState
                            message="Consultando usuarios..."
                        />

                    )}

                    {!loading && error && (

                        <ErrorState
                            title="Error al consultar usuarios"
                            message={error}
                            validationErrors={validationErrors}
                            onRetry={reload}
                        />

                    )}

                    {!loading && !error && users.length === 0 && (

                        <EmptyState
                            title="No se encontraron usuarios"
                            message="No existen registros que coincidan con los criterios seleccionados."
                        />

                    )}

                    {!loading && !error && users.length > 0 && (

                        <UsersTable
                            users={users}
                            sortBy={filters.sort_by}
                            sortDirection={filters.sort_direction}
                            onSort={changeSort}
                            onView={formOpen ? undefined : handleView}
                            onEdit={formOpen ? undefined : handleEdit}
                            loading={loading}
                        />

                    )}

                </div>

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