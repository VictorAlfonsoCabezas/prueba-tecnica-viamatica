import { useState } from 'react';

import { useUsers } from '../../hooks/useUsers';
import userService from '../../services/userService';

import UsersFilters from '../../components/users/UsersFilters';
import UsersTable from '../../components/users/UsersTable';
import CreateUserForm from '../../components/users/CreateUserForm';
import UserDetails from '../../components/users/UserDetails';
import EditUserForm from '../../components/users/EditUserForm';
import ImportUsersForm from '../../components/users/ImportUsersForm';

import Pagination from '../../components/common/Pagination';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

function Users() {

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showImportForm, setShowImportForm] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [editingUserId, setEditingUserId] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [unlocking, setUnlocking] = useState(false);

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

    // Evitar operaciones simultáneas.
    const formOpen =
    showCreateForm ||
    showImportForm ||
    editingUserId !== null;
    const busy = formOpen || deleting || unlocking;

    // Abrir formulario de importación.
    const handleImport = () => {

        setSuccessMessage('');
        setDeleteError('');
        setSelectedUserId(null);
        setShowImportForm(true);
    };

    // Actualizar el listado después de importar.
    const handleImportSuccess = response => {

        if (response.imported > 0) {

            reload();
        }
    };

    // Abrir formulario de creación.
    const handleCreate = () => {

        setSuccessMessage('');
        setDeleteError('');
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
        setDeleteError('');
        setSelectedUserId(userId);

    };

    // Abrir formulario de edición.
    const handleEdit = userId => {

        setSuccessMessage('');
        setDeleteError('');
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

    // Desbloquear una cuenta de usuario.
    const handleUnlock = async (user) => {

        if (busy || loading) return;

        const confirmed = window.confirm(
            `¿Deseas desbloquear al usuario ${user.name}?`
        );

        if (!confirmed) return;

        setUnlocking(true);
        setSuccessMessage('');
        setDeleteError('');
        setSelectedUserId(null);

        try {

            const response = await userService.unlockUser(user.id);

            setSuccessMessage(
                response.message ?? 'Usuario desbloqueado correctamente.'
            );

            reload();

        } catch (requestError) {

            setDeleteError(
                requestError.response?.data?.message ??
                'No fue posible desbloquear el usuario.'
            );

        } finally {

            setUnlocking(false);

        }

    };

    // Eliminar usuario previa confirmación.
    const handleDelete = async user => {

        if (busy || loading) return;

        const confirmed = window.confirm(
            `¿Estás seguro de eliminar al usuario ${user.name}?`
        );

        if (!confirmed) return;

        setDeleting(true);
        setSuccessMessage('');
        setDeleteError('');
        setSelectedUserId(null);

        try {

            const response = await userService.deleteUser(user.id);

            setSuccessMessage(
                response.message ?? 'Usuario eliminado correctamente.'
            );

            // Retroceder si se elimina el último registro de la página.
            if (users.length === 1 && pagination.current_page > 1) {

                changePage(pagination.current_page - 1);

            } else {

                reload();

            }

        } catch (requestError) {

            setDeleteError(
                requestError.response?.data?.message ??
                'No fue posible eliminar el usuario.'
            );

        } finally {

            setDeleting(false);

        }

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

                <div className="d-flex flex-wrap gap-2">

                    <button
                        type="button"
                        className="btn btn-outline-success"
                        onClick={handleImport}
                        disabled={busy}
                    >
                        <i className="bi bi-file-earmark-spreadsheet me-2" />
                        Importar CSV
                    </button>

                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleCreate}
                        disabled={busy}
                    >
                        <i className="bi bi-person-plus me-2" />
                        Nuevo usuario
                    </button>

                </div>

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

            {/* Error de eliminación. */}
            {deleteError && (

                <ErrorState
                    title="Error al eliminar usuario"
                    message={deleteError}
                />

            )}

            {/* Formulario de importación masiva. */}
            {showImportForm && (

                <ImportUsersForm
                    onSuccess={handleImportSuccess}
                    onCancel={() => setShowImportForm(false)}
                />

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
                            disabled={loading || deleting}
                        >
                            <i className="bi bi-arrow-clockwise me-2" />
                            Actualizar
                        </button>

                    </div>

                </div>

                <div className="card-body">

                    <UsersFilters
                        filters={filters}
                        loading={loading || deleting}
                        onApplyFilters={applyFilters}
                        onResetFilters={resetFilters}
                        onPerPageChange={changePerPage}
                    />

                    {deleting && (

                        <LoadingState
                            message="Eliminando usuario..."
                        />

                    )}

                    {loading && !deleting && (

                        <LoadingState
                            message="Consultando usuarios..."
                        />

                    )}

                    {!loading && !deleting && error && (

                        <ErrorState
                            title="Error al consultar usuarios"
                            message={error}
                            validationErrors={validationErrors}
                            onRetry={reload}
                            loading={loading}
                        />

                    )}

                    {!loading && !deleting && !error && users.length === 0 && (

                        <EmptyState
                            title="No se encontraron usuarios"
                            message="No existen registros que coincidan con los criterios seleccionados."
                        />

                    )}

                    {!loading && !deleting && !error && users.length > 0 && (

                        <UsersTable
                            users={users}
                            sortBy={filters.sort_by}
                            sortDirection={filters.sort_direction}
                            onSort={changeSort}
                            onView={busy ? undefined : handleView}
                            onEdit={busy ? undefined : handleEdit}
                            onDelete={busy ? undefined : handleDelete}
                            onUnlock={busy ? undefined : handleUnlock}
                            loading={loading || deleting}
                        />

                    )}

                </div>

                {!loading && !deleting && !error && (

                    <div className="card-footer bg-white py-3">

                        <Pagination
                            pagination={pagination}
                            onPageChange={changePage}
                            disabled={loading || deleting}
                        />

                    </div>

                )}

            </div>

        </div>

    );
}

export default Users;