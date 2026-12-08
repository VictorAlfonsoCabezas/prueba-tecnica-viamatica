// Importamos nuestro hook personalizado.
import { useAuth } from './hooks/useAuth';


// Componente principal de la aplicación.
function App() {

    // Recuperamos los estados y funciones
    // desde nuestro contexto de autenticación.
    const {
        user,
        loading,
        isAuthenticated,
        sessionError,
        restoreSession,
    } = useAuth();


    // Mientras verificamos la sesión inicial,
    // mostramos un indicador de carga.
    if (loading) {

        return (

            <div className="min-vh-100 d-flex
                            justify-content-center
                            align-items-center">

                <div className="text-center">

                    <div
                        className="spinner-border text-primary"
                        role="status"
                    ></div>

                    <p className="mt-3">
                        Verificando sesión...
                    </p>

                </div>

            </div>

        );

    }


    // Mostramos el estado actual del contexto.
    return (

        <div className="container min-vh-100 d-flex
                        justify-content-center
                        align-items-center">

            <div className="card shadow-sm border-0 p-5">

                {/* Encabezado de la aplicación */}

                <div className="text-center">

                    <i className="bi bi-shield-check
                                  display-1 text-primary">
                    </i>

                    <h1 className="mt-3">
                        Viamatica
                    </h1>

                    <p className="text-muted">
                        Contexto de autenticación
                    </p>

                </div>

                <hr />

                {/* Confirmamos que el contexto está disponible */}

                <div className="alert alert-success">

                    <i className="bi bi-check-circle me-2"></i>

                    AuthProvider configurado correctamente.

                </div>

                {/* Mostramos el estado de autenticación */}

                <p>

                    <strong>Estado:</strong>{' '}

                    {isAuthenticated
                        ? 'Autenticado'
                        : 'No autenticado'}

                </p>

                {/* Mostramos el usuario actual */}

                <p>

                    <strong>Usuario:</strong>{' '}

                    {user?.username || 'Sin usuario'}

                </p>

                {/* Mostramos los errores de sesión */}

                {sessionError && (

                    <div className="alert alert-warning">

                        {sessionError}

                    </div>

                )}

                {/* Permite volver a consultar la sesión */}

                <button
                    className="btn btn-primary"
                    onClick={restoreSession}
                >

                    <i className="bi bi-arrow-clockwise me-2"></i>

                    Verificar sesión

                </button>

            </div>

        </div>

    );

}


// Exportamos el componente principal.
export default App;