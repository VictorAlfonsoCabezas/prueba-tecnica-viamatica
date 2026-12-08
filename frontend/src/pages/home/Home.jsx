import { useAuth } from '../../hooks/useAuth';

// Formatear fechas recibidas desde Laravel.
function formatDate(value) {

    if (!value) {
        return 'Sin registro';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Sin registro';
    }

    return date.toLocaleString('es-EC', {
        timeZone: 'America/Guayaquil',
    });
}

function Home() {

    // Obtener los datos del usuario autenticado.
    const { user } = useAuth();

    const person = user?.person;

    const roles = user?.roles ?? [];

    // Información personal y de la cuenta.
    const fields = [
        ['Nombres', [
            person?.first_name,
            person?.second_name,
        ].filter(Boolean).join(' ')],

        ['Apellidos', [
            person?.first_last_name,
            person?.second_last_name,
        ].filter(Boolean).join(' ')],

        ['Identificación', person?.identification],

        ['Fecha de nacimiento', person?.birth_date],

        ['Nombre de usuario', user?.username],

        ['Correo electrónico', user?.email],

        ['Estado de la cuenta', user?.status],

        ['Roles', roles.map(role => role.name).join(', ')],
    ];

    return (

        <div className="container-fluid px-0">

            {/* Encabezado de bienvenida. */}
            <div className="mb-4">

                <h1 className="h3 fw-bold">

                    Bienvenido, {user?.name}

                </h1>

                <p className="text-muted">

                    Consulte su información personal
                    y el estado de su cuenta.

                </p>

            </div>

            {/* Indicadores de seguridad. */}
            <div className="row g-3 mb-4">

                <div className="col-12 col-md-6">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <i
                                className="bi bi-clock-history
                                           text-primary fs-3"
                                aria-hidden="true"
                            />

                            <h2 className="h6 text-muted mt-3">

                                Último inicio de sesión

                            </h2>

                            <p className="fw-bold mb-0">

                                {formatDate(user?.last_login_at)}

                            </p>

                        </div>

                    </div>

                </div>

                <div className="col-12 col-md-6">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <i
                                className="bi bi-shield-exclamation
                                           text-warning fs-3"
                                aria-hidden="true"
                            />

                            <h2 className="h6 text-muted mt-3">

                                Intentos fallidos consecutivos

                            </h2>

                            <p className="h3 fw-bold mb-0">

                                {user?.failed_attempts ?? 0}

                            </p>

                        </div>

                    </div>

                </div>

            </div>

            {/* Información del usuario. */}
            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white py-3">

                    <h2 className="h5 mb-0">

                        <i className="bi bi-person-circle me-2" />

                        Información de mi cuenta

                    </h2>

                </div>

                <div className="card-body">

                    <dl className="row g-3 mb-0">

                        {fields.map(([label, value]) => (

                            <div
                                key={label}
                                className="col-12 col-md-6"
                            >

                                <dt className="text-muted small">

                                    {label}

                                </dt>

                                <dd className="fw-semibold text-break">

                                    {value || 'No registrado'}

                                </dd>

                            </div>

                        ))}

                    </dl>

                </div>

            </div>

        </div>

    );
}

export default Home;