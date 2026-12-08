// Importamos Link para navegar sin recargar la aplicación.
import { Link } from 'react-router-dom';

// Importamos el hook de autenticación.
import { useAuth } from '../../hooks/useAuth';

/**
 * Página mostrada cuando la ruta solicitada
 * no existe dentro de nuestra aplicación.
 */
function NotFound() {

    // Verificamos si existe una sesión autenticada.
    const { isAuthenticated } = useAuth();

    return (

        <div className="min-vh-100 d-flex
                        align-items-center
                        justify-content-center bg-light">

            <div className="text-center p-4">

                <h1 className="display-1 fw-bold text-primary">
                    404
                </h1>

                <h2 className="h4">
                    Página no encontrada
                </h2>

                <p className="text-muted">
                    La página solicitada no existe.
                </p>

                {/* Determinamos el destino según la sesión. */}
                <Link
                    to={isAuthenticated ? '/dashboard' : '/login'}
                    className="btn btn-primary"
                >
                    <i className="bi bi-house me-2" />

                    Regresar al inicio
                </Link>

            </div>

        </div>
    );
}

export default NotFound;