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
 * Convertir las fechas de Laravel a un formato legible.
 */
function formatDate(value) {

    if (!value) {
        return '—';
    }

    const date = new Date(value);

    // Verificar que la fecha recibida sea válida.
    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    // Mostrar la fecha y hora de Ecuador continental.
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
 * Definir las columnas específicas del módulo de usuarios.
 */
const columns = [

    {
        key: 'id',
        label: 'ID',
    },

    {
        key: 'name',
        label: 'Nombre',

        render: (user) => (

            <span className="fw-semibold">
                {user.name}
            </span>

        ),
    },

    {
        key: 'username',
        label: 'Usuario',
    },

    {
        key: 'identification',
        label: 'Identificación',

        // Obtener la identificación desde la relación person.
        render: (user) => user.person?.identification ?? '—',
    },

    {
        key: 'email',
        label: 'Correo electrónico',
    },

    {
        key: 'roles',
        label: 'Roles',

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

        render: (user) => {

            // Obtener la configuración correspondiente al estado.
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

        render: (user) => formatDate(user.last_login_at),
    },

    {
        key: 'actions',
        label: 'Acciones',
        headerClassName: 'text-center',
        className: 'text-center',

        render: () => (

            <div className="btn-group btn-group-sm">

                {/* Botón para consultar el usuario */}
                <button
                    type="button"
                    className="btn btn-outline-info"
                    title="Consultar usuario"
                    aria-label="Consultar usuario"
                    disabled
                >
                    <i className="bi bi-eye" />
                </button>

                {/* Botón para editar el usuario */}
                <button
                    type="button"
                    className="btn btn-outline-primary"
                    title="Editar usuario"
                    aria-label="Editar usuario"
                    disabled
                >
                    <i className="bi bi-pencil-square" />
                </button>

                {/* Botón para eliminar el usuario */}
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
 * Tabla específica del módulo de usuarios.
 */
function UsersTable({ users = [] }) {

    return (

        <DataTable
            columns={columns}
            data={users}
            rowKey="id"
            emptyMessage="No se encontraron usuarios."
        />

    );

}

export default UsersTable;