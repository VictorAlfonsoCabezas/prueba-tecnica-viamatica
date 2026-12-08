// Importamos useState para controlar el proceso
// de cierre de sesión.
import { useState } from 'react';

// Importamos nuestro hook de autenticación.
import { useAuth } from '../../hooks/useAuth';


/**
 * ==========================================================
 * COMPONENTE: Navbar
 * ==========================================================
 *
 * Barra superior del sistema administrativo.
 *
 * Responsabilidades:
 *
 * - Mostrar información del usuario autenticado.
 * - Permitir mostrar u ocultar el menú lateral.
 * - Gestionar el cierre de sesión.
 * - Mostrar errores relacionados con la sesión.
 *
 * Propiedades:
 *
 * onToggleSidebar:
 * Función recibida desde AdminLayout para controlar
 * la visibilidad del menú lateral.
 *
 * sidebarOpen:
 * Indica si el menú lateral se encuentra abierto.
 */
function Navbar({ onToggleSidebar, sidebarOpen }) {

    /*
    |--------------------------------------------------------------------------
    | Contexto de autenticación
    |--------------------------------------------------------------------------
    */

    // Recuperamos la información del usuario
    // y las funciones de autenticación.

    const {
        user,
        logout,
        sessionError,
    } = useAuth();


    /*
    |--------------------------------------------------------------------------
    | Estados locales
    |--------------------------------------------------------------------------
    */

    // Controlamos si existe una solicitud
    // de cierre de sesión en ejecución.

    const [loggingOut, setLoggingOut] = useState(false);


    /*
    |--------------------------------------------------------------------------
    | Cerrar sesión
    |--------------------------------------------------------------------------
    */

    const handleLogout = async () => {

        // Evitamos ejecutar varias solicitudes
        // de cierre de sesión simultáneamente.

        if (loggingOut) {
            return;
        }

        // Activamos el indicador de carga.

        setLoggingOut(true);

        try {

            // Ejecutamos el cierre de sesión
            // mediante nuestro contexto global.

            await logout();

        } catch {

            // AuthContext administra el error
            // relacionado con el cierre de sesión.

        } finally {

            // Finalizamos el indicador de carga.

            setLoggingOut(false);

        }

    };


    /*
    |--------------------------------------------------------------------------
    | Renderizado del componente
    |--------------------------------------------------------------------------
    */

    return (

        <header className="admin-navbar bg-white border-bottom">

            <div className="d-flex align-items-center
                            justify-content-between
                            flex-wrap gap-3 px-3 py-3">

                {/* =========================================
                    SECCIÓN IZQUIERDA
                    ========================================= */}

                <div className="d-flex align-items-center gap-3">

                    {/* Botón para controlar el menú lateral. */}

                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={onToggleSidebar}
                        aria-label="Alternar menú lateral"
                        aria-expanded={sidebarOpen}
                        aria-controls="admin-sidebar"
                    >

                        <i className="bi bi-list fs-5" />

                    </button>


                    {/* Título de la barra superior. */}

                    <span className="fw-semibold d-none d-md-inline">

                        Panel administrativo

                    </span>

                </div>


                {/* =========================================
                    SECCIÓN DERECHA
                    ========================================= */}

                <div className="d-flex align-items-center gap-3">

                    {/* Icono del usuario autenticado. */}

                    <div className="bg-light rounded-circle
                                    d-flex align-items-center
                                    justify-content-center"
                         style={{
                             width: '42px',
                             height: '42px',
                         }}
                    >

                        <i className="bi bi-person-fill
                                      fs-4 text-secondary" />

                    </div>


                    {/* Información del usuario. */}

                    <div className="d-none d-sm-block">

                        <div className="fw-semibold">

                            {user?.name || 'Usuario'}

                        </div>

                        <small className="text-muted">

                            {user?.username}

                        </small>

                    </div>


                    {/* Botón de cierre de sesión. */}

                    <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        aria-label="Cerrar sesión"
                    >

                        {loggingOut ? (

                            <>

                                <span
                                    className="spinner-border
                                               spinner-border-sm me-2"
                                    aria-hidden="true"
                                />

                                Cerrando...

                            </>

                        ) : (

                            <>

                                <i className="bi bi-box-arrow-right me-2" />

                                Salir

                            </>

                        )}

                    </button>

                </div>

            </div>


            {/* =========================================
                ERRORES RELACIONADOS CON LA SESIÓN
                ========================================= */}

            {sessionError && (

                <div className="px-3 pb-3">

                    <div
                        className="alert alert-warning mb-0"
                        role="alert"
                    >

                        <i className="bi bi-exclamation-triangle me-2" />

                        {sessionError}

                    </div>

                </div>

            )}

        </header>

    );

}


// Exportamos el componente para utilizarlo
// posteriormente dentro de AdminLayout.
export default Navbar;