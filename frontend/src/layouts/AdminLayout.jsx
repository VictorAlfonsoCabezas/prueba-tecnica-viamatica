// Importamos useState para administrar
// la visibilidad del menú lateral.
import { useState } from 'react';

// Importamos Outlet para renderizar
// las páginas hijas de React Router.
import { Outlet } from 'react-router-dom';

// Importamos nuestros componentes administrativos.
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';

// Importamos los estilos personalizados
// del panel administrativo.
import '../styles/admin.css';


/**
 * ==========================================================
 * COMPONENTE: AdminLayout
 * ==========================================================
 *
 * Estructura principal del sistema administrativo.
 *
 * Responsabilidades:
 *
 * - Integrar el menú lateral.
 * - Integrar la barra superior.
 * - Controlar la visibilidad del menú lateral.
 * - Renderizar dinámicamente las páginas administrativas.
 * - Mantener una estructura visual reutilizable.
 */
function AdminLayout() {

    /*
    |--------------------------------------------------------------------------
    | Estados locales
    |--------------------------------------------------------------------------
    */

    // El valor true indica que el menú lateral
    // se encuentra visible inicialmente.

    const [sidebarOpen, setSidebarOpen] = useState(true);


    /*
    |--------------------------------------------------------------------------
    | Controlar la visibilidad del menú lateral
    |--------------------------------------------------------------------------
    */

    const toggleSidebar = () => {

        // Invertimos el estado anterior.
        //
        // Si estaba abierto, lo cerramos.
        // Si estaba cerrado, lo abrimos.

        setSidebarOpen((previousState) => !previousState);

    };


    /*
    |--------------------------------------------------------------------------
    | Renderizado del layout administrativo
    |--------------------------------------------------------------------------
    */

    return (

        <div className="admin-layout d-flex min-vh-100">


            {/* =========================================
                MENÚ LATERAL
                ========================================= */}

            {sidebarOpen && (

                <div
                    id="admin-sidebar"
                    className="admin-sidebar-container"
                >

                    <Sidebar />

                </div>

            )}


            {/* =========================================
                CONTENEDOR PRINCIPAL
                ========================================= */}

            <div className="admin-main d-flex
                            flex-column flex-grow-1">


                {/* Barra superior administrativa. */}

                <Navbar
                    onToggleSidebar={toggleSidebar}
                    sidebarOpen={sidebarOpen}
                />


                {/* =====================================
                    CONTENIDO DINÁMICO
                    ===================================== */}

                <main className="admin-content
                                 flex-grow-1 p-4">

                    {/* React Router renderizará aquí
                        la página correspondiente
                        a la ruta seleccionada. */}

                    <Outlet />

                </main>


                {/* =====================================
                    PIE DE PÁGINA
                    ===================================== */}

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


// Exportamos el layout para utilizarlo
// posteriormente en AppRouter.jsx.
export default AdminLayout;