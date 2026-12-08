import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/authService';

// Formatear fechas en horario de Ecuador.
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

    const { user } = useAuth();

    const [security, setSecurity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    // Consultar información histórica desde Laravel.
    useEffect(() => {

        let active = true;

        const fetchInformation = async () => {

            try {

                const response = await authService.me();

                if (!active) return;

                if (!response.security) {
                    throw new Error(
                        'Información de seguridad no disponible.'
                    );
                }

                setSecurity(response.security);
                setError('');

            } catch (requestError) {

                if (!active) return;

                setSecurity(null);

                setError(
                    requestError.response?.data?.message ??
                    'No fue posible consultar la información.'
                );

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchInformation();

        return () => {
            active = false;
        };

    }, [reloadKey, user?.id]);

    const reload = () => {

        setLoading(true);
        setError('');

        setReloadKey(previous => previous + 1);
    };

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

    const indicators = [

        {
            title: 'Sesión actual',
            value: formatDate(security?.current_login_at),
            icon: 'bi-person-check',
            color: 'success',
        },

        {
            title: 'Último inicio de sesión anterior',
            value: formatDate(security?.previous_login_at),
            icon: 'bi-clock-history',
            color: 'primary',
        },

        {
            title: 'Intentos fallidos históricos',
            value: security?.failed_attempts_total,
            icon: 'bi-shield-exclamation',
            color: 'warning',
        },
    ];

    return (

        <div className="container-fluid px-0">

            <div className="mb-4">

                <h1 className="h3 fw-bold">
                    Bienvenido, {user?.name}
                </h1>

                <p className="text-muted">
                    Consulte su información personal
                    y el estado de su cuenta.
                </p>

            </div>

            {/* Estado de carga. */}
            {loading && (

                <div
                    className="text-center py-4"
                    role="status"
                >

                    <span
                        className="spinner-border text-primary"
                        aria-hidden="true"
                    />

                    <p className="text-muted mt-2">
                        Consultando información...
                    </p>

                </div>

            )}

            {/* Estado de error. */}
            {!loading && error && (

                <div
                    className="alert alert-danger"
                    role="alert"
                >

                    <p>{error}</p>

                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={reload}
                    >
                        Reintentar
                    </button>

                </div>

            )}

            {/* Indicadores de seguridad. */}
            {!loading && !error && security && (

                <div className="row g-3 mb-4">

                    {indicators.map(indicator => (

                        <div
                            key={indicator.title}
                            className="col-12 col-md-4"
                        >

                            <div className="card border-0 shadow-sm h-100">

                                <div className="card-body">

                                    <i
                                        className={`
                                            bi
                                            ${indicator.icon}
                                            text-${indicator.color}
                                            fs-3
                                        `}
                                        aria-hidden="true"
                                    />

                                    <h2 className="h6 text-muted mt-3">

                                        {indicator.title}

                                    </h2>

                                    <p className="fw-bold mb-0">

                                        {indicator.value ?? 'Sin registro'}

                                    </p>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

            {/* Información del usuario. */}
            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white py-3">

                    <h2 className="h5 mb-0">

                        <i
                            className="bi bi-person-circle me-2"
                            aria-hidden="true"
                        />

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