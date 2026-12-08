import DataTable from '../common/DataTable';


/**
 * Configuración visual de los estados de usuario.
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
 * Convertir fechas al formato utilizado en Ecuador.
 */
function formatDate(value) {

    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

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
 * Configuración de las columnas.
 *
 * sortable: true habilita el ordenamiento.
 * Solo habilitamos campos admitidos por Laravel.
 */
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

        render: (user) => (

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
        sortable: false,

        render: (user) =>
            user.person?.identification ?? '—',
    },

    {
        key: 'email',
        label: 'Correo electrónico',
        sortable: true,
    },

    {
        key: 'roles',
        label: 'Roles',
        sortable: false,

        render: (user) => (

            <div className="d-flex flex-wrap gap-1">

                {user.roles?.length > 0 ? (

                    user.roles.map((role) => (

                        <span
                            key={role.id}
                            className="badge bg-light text-dark border"
                        >

                            {role.name}

                        </span>

                    ))

                ) : (

                    <span className="text-muted">
                        Sin rol
                    </span>

                )}

            </div>

        ),
    },

    {
        key: 'status',
        label: 'Estado',
        sortable: true,

        render: (user) => {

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
        sortable: false,
        className: 'text-nowrap',

        render: (user) => formatDate(user.last_login_at),
    },

    {
        key: 'actions',
        label: 'Acciones',
        sortable: false,
        headerClassName: 'text-center',
        className: 'text-center',

        render: () => (

            <div className="btn-group btn-group-sm">

                {/* Consultar usuario */}
                <button
                    type="button"
                    className="btn btn-outline-info"
                    title="Consultar usuario"
                    aria-label="Consultar usuario"
                    disabled
                >

                    <i className="bi bi-eye" />

                </button>

                {/* Editar usuario */}
                <button
                    type="button"
                    className="btn btn-outline-primary"
                    title="Editar usuario"
                    aria-label="Editar usuario"
                    disabled
                >

                    <i className="bi bi-pencil-square" />

                </button>

                {/* Eliminar usuario */}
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

        ),
    },

];


/**
 * Tabla especializada del módulo de usuarios.
 */
function UsersTable({
    users = [],
    sortBy,
    sortDirection,
    onSort,
    loading = false,
}) {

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