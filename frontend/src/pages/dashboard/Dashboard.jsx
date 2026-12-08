// Importamos useState para controlar el cierre de sesión.
import { useState } from 'react';

// Importamos nuestro hook de autenticación.
import { useAuth } from '../../hooks/useAuth';

/**
 * Página principal del sistema.
 *
 * Muestra información del usuario autenticado
 * y permite cerrar la sesión.
 */
function Dashboard() {

    // Recuperamos la información y funciones del contexto.
    const {
        user,
        logout,
        sessionError,
    } = useAuth();

    // Controlamos el estado del botón de cierre de sesión.
    const [loggingOut, setLoggingOut] = useState(false);

    /**
     * Solicita a Laravel finalizar la sesión activa.
     */
    const handleLogout = async () => {

        // Evitamos solicitudes simultáneas.
        if (loggingOut) {
            return;
        }

        setLoggingOut(true);

        try {

            // Laravel revoca el token de autenticación.
            await logout();

        } catch {

            // AuthContext administra el mensaje de error.

        } finally {

            // Restablecemos el estado del botón.
            setLoggingOut(false);

        }
    };

    return (

        <div className="min-vh-100 bg-light">

            {/* Barra superior de navegación. */}
            <nav className="navbar navbar-dark bg-primary">

                <div className="container-fluid">

                    <span className="navbar-brand">
                        Viamatica
                    </span>

                    {/* Botón para cerrar sesión. */}
                    <button
                        className="btn btn-outline-light"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        <i className="bi bi-box-arrow-right me-2" />

                        {loggingOut
                            ? 'Cerrando sesión...'
                            : 'Cerrar sesión'}
                    </button>

                </div>

            </nav>

            {/* Contenido principal del Dashboard. */}
            <main className="container py-4">

                <h1 className="h3 mb-4">
                    Dashboard
                </h1>

                {/* Mensajes de error de la sesión. */}
                {sessionError && (
                    <div className="alert alert-warning">
                        {sessionError}
                    </div>
                )}

                {/* Información del usuario autenticado. */}
                <div className="card border-0 shadow-sm">

                    <div className="card-body p-4">

                        <h2 className="h4">
                            Bienvenido, {user?.name}
                        </h2>

                        <p className="text-muted">
                            Ha iniciado sesión correctamente.
                        </p>

                        <hr />

                        <p>
                            <strong>ID:</strong> {user?.id}
                        </p>

                        <p>
                            <strong>Usuario:</strong> {user?.username}
                        </p>

                        <p className="mb-0">
                            <strong>Correo:</strong> {user?.email}
                        </p>

                    </div>

                </div>

            </main>

        </div>
    );
}

// Exportamos nuestra página principal.
export default Dashboard;