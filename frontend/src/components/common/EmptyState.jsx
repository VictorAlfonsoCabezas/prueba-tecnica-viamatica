/**
 * Componente reutilizable para mostrar
 * consultas sin resultados.
 */
function EmptyState({

    title = 'No se encontraron registros',

    message = 'No existen registros disponibles.',

    icon = 'bi-search',

}) {

    return (

        <div
            className="text-center py-5"
            role="status"
        >

            {/* Icono configurable. */}
            <i
                className={`bi ${icon} display-4 text-muted`}
                aria-hidden="true"
            />


            {/* Título personalizado. */}
            <h5 className="mt-3">

                {title}

            </h5>


            {/* Descripción personalizada. */}
            <p className="text-muted mb-0">

                {message}

            </p>

        </div>

    );

}

export default EmptyState;