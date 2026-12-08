// Importamos BrowserRouter para habilitar
// la navegación mediante URLs.
import { BrowserRouter } from 'react-router-dom';

// Importamos nuestro administrador central de rutas.
import AppRouter from './routes/AppRouter';

// Importamos nuestro hook de autenticación.
import { useAuth } from './hooks/useAuth';

// Importamos el administrador de tokens.
import { getToken } from './utils/tokenStorage';

// Importamos el componente reutilizable de carga.
import LoadingScreen from './components/common/LoadingScreen';


/**
 * Componente principal de la aplicación.
 *
 * Responsabilidades:
 *
 * 1. Verificar el estado inicial de la sesión.
 * 2. Permitir recuperar una sesión existente.
 * 3. Habilitar la navegación mediante React Router.
 */
function App() {

    /*
    |--------------------------------------------------------------------------
    | Contexto de autenticación
    |--------------------------------------------------------------------------
    */

    // Recuperamos los estados y funciones
    // de nuestro contexto global de autenticación.

    const {
        loading,
        isAuthenticated,
        sessionError,
        restoreSession,
    } = useAuth();


    /*
    |--------------------------------------------------------------------------
    | Verificación inicial de la sesión
    |--------------------------------------------------------------------------
    */

    // Mientras Laravel verifica el token,
    // mostramos nuestro componente de carga.

    if (loading) {

        return (

            <LoadingScreen
                title="Viamatica"
                message="Verificando sesión..."
                description="Por favor, espere un momento."
            />

        );

    }


    /*
    |--------------------------------------------------------------------------
    | Recuperación de sesión
    |--------------------------------------------------------------------------
    */

    // Si existe un token almacenado, pero no fue
    // posible verificarlo, permitimos reintentar.
    //
    // Esto evita perder la sesión por un problema
    // temporal de conexión con Laravel.

    if (!isAuthenticated && getToken()) {

        return (

            <div className="container min-vh-100 d-flex
                            align-items-center
                            justify-content-center">

                <div
                    className="card border-0 shadow-sm p-4 w-100"
                    style={{ maxWidth: '450px' }}
                >

                    {/* Título de recuperación. */}

                    <h2 className="h4">
                        Recuperar sesión
                    </h2>


                    {/* Mensaje de error. */}

                    <div className="alert alert-warning">

                        {sessionError ||
                            'No fue posible verificar la sesión.'}

                    </div>


                    {/* Botón para reintentar la conexión. */}

                    <button
                        className="btn btn-primary"
                        onClick={restoreSession}
                    >

                        <i className="bi bi-arrow-clockwise me-2" />

                        Reintentar conexión

                    </button>

                </div>

            </div>

        );

    }


    /*
    |--------------------------------------------------------------------------
    | Administrador de navegación
    |--------------------------------------------------------------------------
    */

    // BrowserRouter habilita la navegación
    // utilizando las URLs del navegador.
    //
    // AppRouter determina qué componente mostrar
    // dependiendo de la ruta solicitada.

    return (

        <BrowserRouter>

            <AppRouter />

        </BrowserRouter>

    );

}


// Exportamos nuestro componente principal.
export default App;