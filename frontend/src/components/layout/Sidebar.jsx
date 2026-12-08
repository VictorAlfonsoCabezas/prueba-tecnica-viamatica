// Importamos NavLink desde React Router.
//
// A diferencia de Link, NavLink permite identificar
// automáticamente si una ruta se encuentra activa.
import { NavLink } from 'react-router-dom';

// Calculamos el año actual fuera del componente.
// Esto evita ejecutar una función impura
// durante el renderizado de React.
const CURRENT_YEAR = new Date().getFullYear();


/**
 * ==========================================================
 * COMPONENTE: Sidebar
 * ==========================================================
 *
 * Componente encargado de mostrar el menú lateral
 * de navegación del sistema administrativo.
 *
 * Responsabilidades:
 *
 * - Mostrar las opciones de navegación.
 * - Identificar la página actualmente seleccionada.
 * - Permitir navegar sin recargar el navegador.
 * - Mantener centralizadas las opciones del menú.
 */
function Sidebar({ onNavigate }) {

    /*
    |--------------------------------------------------------------------------
    | Configuración de las opciones del menú
    |--------------------------------------------------------------------------
    */

    // Definimos las opciones mediante un arreglo de objetos.
    //
    // Esto permitirá agregar nuevos módulos sin tener
    // que duplicar el código HTML de cada opción.

    const menuItems = [

        {
            id: 1,
            title: 'Dashboard',
            path: '/dashboard',
            icon: 'bi-speedometer2',
            enabled: true,
        },

        {
            id: 2,
            title: 'Usuarios',
            path: '/users',
            icon: 'bi-people',
            enabled: true,
        },

    ];


    /*
    |--------------------------------------------------------------------------
    | Renderizar el menú lateral
    |--------------------------------------------------------------------------
    */

    return (

        <aside
            className="admin-sidebar bg-dark text-white
                       d-flex flex-column p-3"
        >

            {/* Encabezado del menú lateral. */}

            <div className="sidebar-brand mb-4">

                <h2 className="h4 fw-bold mb-1">

                    <i className="bi bi-shield-check me-2" />

                    Viamatica

                </h2>

                <small className="text-white-50">
                    Sistema administrativo
                </small>

            </div>


            {/* Separador del encabezado. */}

            <hr className="border-secondary" />


            {/* Título de la sección de navegación. */}

            <div className="small text-white-50 mb-3">

                MENÚ PRINCIPAL

            </div>


            {/* Contenedor de las opciones del menú. */}

            <nav
                className="nav nav-pills flex-column gap-2"
                aria-label="Menú principal"
            >

                {/* Recorremos las opciones del arreglo. */}

                {menuItems.map((item) => (

                    item.enabled ? (

                        // Opción de navegación habilitada.

                        <NavLink
                            key={item.id}
                            to={item.path}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `nav-link ${
                                    isActive
                                        ? 'active bg-primary text-white'
                                        : 'text-white'
                                }`
                            }
                        >

                            {/* Icono de la opción. */}

                            <i className={`bi ${item.icon} me-2`} />


                            {/* Nombre de la opción. */}

                            {item.title}

                        </NavLink>

                    ) : (

                        // Opción pendiente de implementación.
                        // Evitamos navegar hacia rutas inexistentes.

                        <span
                            key={item.id}
                            className="nav-link text-white-50"
                            aria-disabled="true"
                        >

                            <i className={`bi ${item.icon} me-2`} />

                            {item.title}

                            <small className="ms-2">
                                Próximamente
                            </small>

                        </span>

                    )

                ))}

            </nav>


            {/* Pie del menú lateral. */}

            <div className="mt-auto pt-4">

                <hr className="border-secondary" />

                <small className="text-white-50">

                    {/* Mostramos el año calculado previamente. */}
                    Viamatica © {CURRENT_YEAR}

                </small>
            </div>

        </aside>

    );

}


// Exportamos el componente para utilizarlo
// posteriormente dentro de AdminLayout.
export default Sidebar;