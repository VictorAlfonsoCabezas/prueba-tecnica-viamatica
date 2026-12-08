import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

import { useAuth } from '../../hooks/useAuth';
import dashboardService from '../../services/dashboardService';

// Configuración visual de los indicadores.
// Los valores se obtienen exclusivamente desde Laravel.
const dashboardIndicators = [
    {
        key: 'total_users',
        title: 'Total de usuarios',
        icon: 'bi-people',
        color: 'primary',
    },
    {
        key: 'active_users',
        title: 'Usuarios activos',
        icon: 'bi-person-check',
        color: 'success',
    },
    {
        key: 'inactive_users',
        title: 'Usuarios inactivos',
        icon: 'bi-person-x',
        color: 'secondary',
    },
    {
        key: 'locked_users',
        title: 'Usuarios bloqueados',
        icon: 'bi-lock',
        color: 'danger',
    },
    {
        key: 'active_sessions',
        title: 'Sesiones activas',
        icon: 'bi-person-workspace',
        color: 'success',
    },
    {
        key: 'total_sessions',
        title: 'Sesiones históricas',
        icon: 'bi-clock-history',
        color: 'info',
    },
    {
        key: 'failed_attempts',
        title: 'Intentos fallidos históricos',
        icon: 'bi-shield-exclamation',
        color: 'warning',
    },
];

function Dashboard() {

    const { user } = useAuth();

    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    // Consultar estadísticas al cargar la página.
    useEffect(() => {

        const controller = new AbortController();

        let active = true;

        const fetchStatistics = async () => {

            try {

                const response =
                    await dashboardService.getStatistics(
                        controller.signal
                    );

                if (!active) return;

                // Validar el contrato de respuesta.
                const valid = dashboardIndicators.every(
                    indicator =>
                        Number.isInteger(
                            response.data?.[indicator.key]
                        )
                );

                if (!valid) {

                    throw new Error(
                        'Respuesta de estadísticas incorrecta.'
                    );
                }

                setStatistics(response.data);
                setError('');

            } catch (requestError) {

                if (
                    !active ||
                    axios.isCancel(requestError)
                ) {
                    return;
                }

                setStatistics(null);

                setError(
                    requestError.response?.data?.message ??
                    'No fue posible consultar las estadísticas.'
                );

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchStatistics();

        // Cancelar solicitudes cuando se abandona la página.
        return () => {

            active = false;

            controller.abort();
        };

    }, [reloadKey]);

    // Actualizar los indicadores.
    const reload = () => {

        setLoading(true);
        setError('');
        setReloadKey(previous => previous + 1);
    };

    return (

        <div className="container-fluid px-0">

            {/* Encabezado. */}
            <div className="d-flex flex-wrap
                            justify-content-between
                            align-items-center gap-3 mb-4">

                <div>

                    <h1 className="h3 fw-bold mb-1">
                        Dashboard
                    </h1>

                    <p className="text-muted mb-0">
                        Indicadores administrativos del sistema.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={reload}
                    disabled={loading}
                >

                    <i
                        className="bi bi-arrow-clockwise me-2"
                        aria-hidden="true"
                    />

                    Actualizar

                </button>

            </div>

            {/* Estado de carga. */}
            {loading && (

                <div
                    className="card mb-4"
                    role="status"
                >

                    <div className="card-body text-center py-5">

                        <span
                            className="spinner-border text-primary"
                            aria-hidden="true"
                        />

                        <p className="text-muted mt-3 mb-0">
                            Consultando estadísticas...
                        </p>

                    </div>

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

            {/* Indicadores calculados desde el servidor. */}
            {!loading && !error && statistics && (

                <div className="row g-3 mb-4">

                    {dashboardIndicators.map(indicator => (

                        <div
                            key={indicator.key}
                            className="col-12 col-sm-6 col-xl-3"
                        >

                            <div className="card h-100 shadow-sm">

                                <div className="card-body p-4">

                                    <div className="d-flex
                                                    justify-content-between
                                                    align-items-start gap-2">

                                        <div>

                                            <p className="text-muted small mb-2">

                                                {indicator.title}

                                            </p>

                                            <h2 className="h3 fw-bold mb-1">

                                                {statistics[indicator.key]}

                                            </h2>

                                        </div>

                                        <div
                                            className={`
                                                rounded-3
                                                p-3
                                                bg-${indicator.color}
                                                bg-opacity-10
                                                text-${indicator.color}
                                            `}
                                        >

                                            <i
                                                className={`bi ${indicator.icon} fs-4`}
                                                aria-hidden="true"
                                            />

                                        </div>

                                    </div>

                                    <small className="text-muted">
                                        Datos del servidor
                                    </small>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

            {/* Información de sesión y accesos rápidos. */}
            <div className="row g-4">

                <div className="col-12 col-lg-7">

                    <div className="card h-100">

                        <div className="card-header bg-white py-3">

                            <h2 className="h6 fw-semibold mb-0">

                                <i
                                    className="bi bi-person-circle me-2"
                                    aria-hidden="true"
                                />

                                Información de la sesión

                            </h2>

                        </div>

                        <div className="card-body p-4">

                            <div
                                className="alert alert-success"
                                role="status"
                            >

                                <i
                                    className="bi bi-shield-check me-2"
                                    aria-hidden="true"
                                />

                                Sesión autenticada correctamente.

                            </div>

                            <dl className="row g-3 mb-0">

                                <div className="col-12 col-md-6">

                                    <dt className="text-muted small">
                                        Identificador
                                    </dt>

                                    <dd className="fw-semibold">
                                        {user?.id ?? 'No disponible'}
                                    </dd>

                                </div>

                                <div className="col-12 col-md-6">

                                    <dt className="text-muted small">
                                        Nombre de usuario
                                    </dt>

                                    <dd className="fw-semibold">
                                        {user?.username ?? 'No disponible'}
                                    </dd>

                                </div>

                                <div className="col-12">

                                    <dt className="text-muted small">
                                        Nombre completo
                                    </dt>

                                    <dd className="fw-semibold">
                                        {user?.name ?? 'No disponible'}
                                    </dd>

                                </div>

                                <div className="col-12">

                                    <dt className="text-muted small">
                                        Correo electrónico
                                    </dt>

                                    <dd className="fw-semibold text-break">
                                        {user?.email ?? 'No disponible'}
                                    </dd>

                                </div>

                            </dl>

                        </div>

                    </div>

                </div>

                {/* Acceso al mantenimiento de usuarios. */}
                <div className="col-12 col-lg-5">

                    <div className="card h-100">

                        <div className="card-header bg-white py-3">

                            <h2 className="h6 fw-semibold mb-0">

                                <i
                                    className="bi bi-grid me-2"
                                    aria-hidden="true"
                                />

                                Accesos rápidos

                            </h2>

                        </div>

                        <div className="card-body p-4">

                            <Link
                                to="/users"
                                className="btn btn-outline-primary
                                           w-100 text-start p-3"
                            >

                                <div className="d-flex
                                                align-items-center gap-3">

                                    <i
                                        className="bi bi-people fs-3"
                                        aria-hidden="true"
                                    />

                                    <div className="flex-grow-1">

                                        <div className="fw-semibold">
                                            Administración de usuarios
                                        </div>

                                        <small className="d-block">
                                            Gestionar usuarios del sistema.
                                        </small>

                                    </div>

                                    <i
                                        className="bi bi-chevron-right"
                                        aria-hidden="true"
                                    />

                                </div>

                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );
}

export default Dashboard;