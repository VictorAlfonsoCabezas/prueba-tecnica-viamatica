import DataTable from '../common/DataTable';

// Configuración de estados.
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

// Formatear fechas.
function formatDate(value) {

    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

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

function UsersTable({
    users = [],
    sortBy,
    sortDirection,
    onSort,
    onView,
    onEdit,
    onDelete,
    onUnlock,
    loading = false,
}) {

    // Definir las columnas de la tabla.
    const columns = [

        {
            key: 'id',
            label: 'ID',
            sortable: true,
        },

        {
            key: 'name',
            label: 'Nombre',
            sortable: true,
            render: user => (
                <span className="fw-semibold">
                    {user.name}
                </span>
            ),
        },

        {
            key: 'username',
            label: 'Usuario',
            sortable: true,
        },

        {
            key: 'identification',
            label: 'Identificación',
            render: user => user.person?.identification ?? '—',
        },

        {
            key: 'email',
            label: 'Correo electrónico',
            sortable: true,
        },

        {
            key: 'roles',
            label: 'Roles',
            render: user => (

                <div className="d-flex flex-wrap gap-1">

                    {user.roles?.length > 0
                        ? user.roles.map(role => (

                            <span
                                key={role.id}
                                className="badge bg-light text-dark border"
                            >
                                {role.name}
                            </span>

                        ))
                        : 'Sin rol'
                    }

                </div>

            ),
        },

        {
            key: 'status',
            label: 'Estado',
            sortable: true,
            render: user => {

                const status = USER_STATUS[user.status] ?? {
                    label: 'Desconocido',
                    className: 'bg-secondary',
                };

                return (
                    <span className={`badge ${status.className}`}>
                        {status.label}
                    </span>
                );
            },
        },

        {
            key: 'last_login_at',
            label: 'Último acceso',
            className: 'text-nowrap',
            render: user => formatDate(user.last_login_at),
        },

        {
            key: 'actions',
            label: 'Acciones',
            headerClassName: 'text-center',
            className: 'text-center',

            render: user => (

                <div className="btn-group btn-group-sm">

                    {/* Consultar usuario. */}
                    <button
                        type="button"
                        className="btn btn-outline-info"
                        title="Consultar usuario"
                        aria-label="Consultar usuario"
                        onClick={() => onView(user.id)}
                        disabled={loading || !onView}
                    >
                        <i className="bi bi-eye" />
                    </button>

                    {/* Pendiente: editar usuario. */}
                    <button
                        type="button"
                        className="btn btn-outline-primary"
                        title="Editar usuario"
                        aria-label="Editar usuario"
                        onClick={() => onEdit(user.id)}
                        disabled={loading || !onEdit}
                    >
                        <i className="bi bi-pencil-square" />
                    </button>

                    {/*  eliminar usuario. */}
                    <button
                        type="button"
                        className="btn btn-outline-danger"
                        title="Eliminar usuario"
                        aria-label="Eliminar usuario"
                        onClick={() => onDelete(user)}
                        disabled={loading || !onDelete}
                    >
                        <i className="bi bi-trash" />
                    </button>

                    {/* Desbloquear usuario. */}
                    {user.status === 'LOCKED' && (
                        <button
                            type="button"
                            className="btn btn-outline-success"
                            title="Desbloquear usuario"
                            aria-label="Desbloquear usuario"
                            onClick={() => onUnlock(user)}
                            disabled={loading || !onUnlock}
                        >
                            <i className="bi bi-unlock" />
                        </button>
                    )}

                </div>

            ),
        },

    ];

    return (

        <DataTable
            columns={columns}
            data={users}
            rowKey="id"
            emptyMessage="No se encontraron usuarios."
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSort={onSort}
            loading={loading}
        />

    );
}

export default UsersTable;