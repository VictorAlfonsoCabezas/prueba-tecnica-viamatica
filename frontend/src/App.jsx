// Importamos useState para administrar el estado
// del botón de cierre de sesión.
import { useState } from 'react';

// Importamos nuestro hook de autenticación.
import { useAuth } from './hooks/useAuth';

// Importamos la página de inicio de sesión.
import Login from './pages/auth/Login';

// Importamos el administrador de tokens.
import { getToken } from './utils/tokenStorage';


/**
 * Componente principal de la aplicación.
 *
 * Determina qué pantalla mostrar dependiendo
 * del estado de autenticación del usuario.
 */
function App() {

    /*
    |--------------------------------------------------------------------------
    | Contexto de autenticación
    |--------------------------------------------------------------------------
    */

    const {
        user,
        loading,
        isAuthenticated,
        sessionError,
        restoreSession,
        logout,
    } = useAuth();


    // Controla el proceso de cierre de sesión.
    const [loggingOut, setLoggingOut] = useState(false);


    /*
    |--------------------------------------------------------------------------
    | Cerrar sesión
    |--------------------------------------------------------------------------
    */

    const handleLogout = async () => {

        // Evitamos solicitudes simultáneas.
        if (loggingOut) {
            return;
        }

        // Activamos el indicador de carga.
        setLoggingOut(true);

        try {

            // Solicitamos el cierre de sesión.
            await logout();

        } catch {

            // AuthContext administra el mensaje
            // de error relacionado con el cierre.

        } finally {

            // Finalizamos el indicador de carga.
            setLoggingOut(false);

        }

    };


    /*
    |--------------------------------------------------------------------------
    | Verificar sesión inicial
    |--------------------------------------------------------------------------
    */

    // Mientras se verifica una sesión existente,
    // mostramos un indicador de carga.
    if (loading) {

        return (

            <div className="min-vh-100 d-flex
                            justify-content-center
                            align-items-center">

                <div className="text-center" role="status">

                    <div className="spinner-border text-primary"></div>

                    <p className="mt-3">
                        Verificando sesión...
                    </p>

                </div>

            </div>

        );

    }


    /*
    |--------------------------------------------------------------------------
    | Recuperación de sesión
    |--------------------------------------------------------------------------
    */

    // Si existe un token, pero no fue posible verificarlo,
    // permitimos reintentar antes de iniciar otra sesión.
    if (!isAuthenticated && getToken()) {

        return (

            <div className="container min-vh-100 d-flex
                            justify-content-center
                            align-items-center">

                <div
                    className="card border-0 shadow-sm p-4 w-100"
                    style={{ maxWidth: '450px' }}
                >

                    <h2 className="h4">
                        Recuperar sesión
                    </h2>

                    <div className="alert alert-warning">

                        {sessionError ||
                            'No fue posible verificar la sesión.'}

                    </div>

                    <button
                        className="btn btn-primary"
                        onClick={restoreSession}
                    >

                        <i className="bi bi-arrow-clockwise me-2"></i>

                        Reintentar conexión

                    </button>

                </div>

            </div>

        );

    }


    /*
    |--------------------------------------------------------------------------
    | Usuario no autenticado
    |--------------------------------------------------------------------------
    */

    // Si no existe una sesión autenticada,
    // mostramos el formulario de inicio de sesión.
    if (!isAuthenticated) {

        return <Login />;

    }


    /*
    |--------------------------------------------------------------------------
    | Usuario autenticado
    |--------------------------------------------------------------------------
    */

    // Pantalla temporal de bienvenida.
    //
    // Posteriormente será reemplazada por nuestro
    // Dashboard y sistema de rutas protegidas.
    return (

        <div className="container min-vh-100 d-flex
                        justify-content-center
                        align-items-center py-4">

            <div
                className="card shadow-sm border-0 w-100"
                style={{ maxWidth: '500px' }}
            >

                <div className="card-body p-5">

                    {/* Encabezado */}

                    <div className="text-center">

                        <i className="bi bi-person-check
                                      display-1 text-success">
                        </i>

                        <h1 className="h3 mt-3">
                            Bienvenido
                        </h1>

                        <p className="text-muted">
                            Inicio de sesión exitoso
                        </p>

                    </div>

                    <hr />


                    {/* Estado de autenticación */}

                    <div className="alert alert-success">

                        <i className="bi bi-check-circle me-2"></i>

                        Sesión autenticada correctamente.

                    </div>


                    {/* Información del usuario */}

                    <p>

                        <strong>ID:</strong>{' '}

                        {user?.id}

                    </p>

                    <p>

                        <strong>Usuario:</strong>{' '}

                        {user?.username}

                    </p>

                    <p>

                        <strong>Correo:</strong>{' '}

                        {user?.email}

                    </p>


                    {/* Errores relacionados con la sesión */}

                    {sessionError && (

                        <div className="alert alert-warning">

                            {sessionError}

                        </div>

                    )}


                    {/* Botón para cerrar sesión */}

                    <button
                        className="btn btn-outline-danger w-100"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >

                        {loggingOut ? (

                            <>

                                <span className="spinner-border
                                                 spinner-border-sm me-2">
                                </span>

                                Cerrando sesión...

                            </>

                        ) : (

                            <>

                                <i className="bi bi-box-arrow-right me-2">
                                </i>

                                Cerrar sesión

                            </>

                        )}

                    </button>

                </div>

            </div>

        </div>

    );

}


// Exportamos el componente principal.
export default App;