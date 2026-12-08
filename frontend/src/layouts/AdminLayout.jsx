// Importamos los hooks necesarios para administrar
// el estado y los eventos del navegador.
import { useState, useEffect } from 'react';

// Importamos Outlet para renderizar las rutas hijas.
import { Outlet } from 'react-router-dom';

// Importamos los componentes administrativos.
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';

// Importamos los estilos personalizados.
import '../styles/admin.css';


/**
 * ==========================================================
 * CONFIGURACIÓN RESPONSIVE
 * ==========================================================
 *
 * Utilizamos el mismo punto de ruptura definido
 * en nuestro archivo admin.css.
 */

const MOBILE_QUERY = '(max-width: 767.98px)';


/**
 * ==========================================================
 * COMPONENTE: AdminLayout
 * ==========================================================
 *
 * Estructura principal del sistema administrativo.
 *
 * Administra:
 *
 * - Menú lateral.
 * - Barra superior.
 * - Contenido dinámico.
 * - Comportamiento responsive.
 * - Pie de página.
 */

function AdminLayout() {

    /*
    |--------------------------------------------------------------------------
    | Estados locales
    |--------------------------------------------------------------------------
    */

    // Detectamos si la pantalla corresponde
    // a un dispositivo móvil.

    const [isMobile, setIsMobile] = useState(
        () => window.matchMedia(MOBILE_QUERY).matches
    );


    // En computadores el menú comienza abierto.
    // En dispositivos móviles comienza cerrado.

    const [sidebarOpen, setSidebarOpen] = useState(
        () => !window.matchMedia(MOBILE_QUERY).matches
    );


    /*
    |--------------------------------------------------------------------------
    | Detectar cambios en el tamaño de pantalla
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        // Creamos una referencia a la consulta responsive.

        const mediaQuery = window.matchMedia(MOBILE_QUERY);


        // Esta función se ejecuta cuando la pantalla
        // cruza el punto de ruptura establecido.

        const handleScreenChange = (event) => {

            // Actualizamos el tipo de dispositivo.

            setIsMobile(event.matches);


            // Cerramos el menú en móviles
            // y lo abrimos en computadores.

            setSidebarOpen(!event.matches);

        };


        // Registramos el evento del navegador.

        mediaQuery.addEventListener(
            'change',
            handleScreenChange
        );


        // Eliminamos el evento cuando el componente
        // deja de estar montado.

        return () => {

            mediaQuery.removeEventListener(
                'change',
                handleScreenChange
            );

        };

    }, []);


    /*
    |--------------------------------------------------------------------------
    | Controlar el menú lateral
    |--------------------------------------------------------------------------
    */

    const toggleSidebar = () => {

        setSidebarOpen(
            (previousState) => !previousState
        );

    };


    // Cerramos directamente el menú.

    const closeSidebar = () => {

        setSidebarOpen(false);

    };


    // Cuando el usuario selecciona una página,
    // cerramos el menú únicamente en móviles.

    const handleNavigation = () => {

        if (isMobile) {

            closeSidebar();

        }

    };


    /*
    |--------------------------------------------------------------------------
    | Cerrar el menú mediante la tecla Escape
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        // Solo registramos el evento cuando
        // el menú móvil se encuentra abierto.

        if (!isMobile || !sidebarOpen) {

            return;

        }


        const handleKeyDown = (event) => {

            if (event.key === 'Escape') {

                setSidebarOpen(false);

            }

        };


        document.addEventListener(
            'keydown',
            handleKeyDown
        );


        // Limpiamos el evento al cerrar el menú
        // o desmontar el componente.

        return () => {

            document.removeEventListener(
                'keydown',
                handleKeyDown
            );

        };

    }, [isMobile, sidebarOpen]);


    /*
    |--------------------------------------------------------------------------
    | Renderizado del componente
    |--------------------------------------------------------------------------
    */

    return (

        <div className="admin-layout d-flex min-vh-100">


            {/* Fondo superpuesto del menú móvil. */}

            {isMobile && sidebarOpen && (

                <div
                    className="admin-sidebar-backdrop"
                    onClick={closeSidebar}
                    aria-hidden="true"
                />

            )}


            {/* Menú lateral administrativo. */}

            <div
                id="admin-sidebar"
                className="admin-sidebar-container"
                hidden={!sidebarOpen}
            >

                {sidebarOpen && (

                    <Sidebar
                        onNavigate={handleNavigation}
                    />

                )}

            </div>


            {/* Contenedor principal. */}

            <div className="admin-main d-flex
                            flex-column flex-grow-1">


                {/* Barra superior. */}

                <Navbar
                    onToggleSidebar={toggleSidebar}
                    sidebarOpen={sidebarOpen}
                />


                {/* Contenido dinámico de las páginas. */}

                <main className="admin-content
                                 flex-grow-1 p-4">

                    <Outlet />

                </main>


                {/* Pie de página. */}

                <footer className="admin-footer
                                   bg-white border-top
                                   text-center py-3">

                    <small className="text-muted">

                        Viamatica | Sistema administrativo

                    </small>

                </footer>

            </div>

        </div>

    );

}


export default AdminLayout;