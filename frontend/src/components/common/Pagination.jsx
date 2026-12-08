/**
 * Generar los números de página visibles.
 *
 * Mostramos un máximo de cinco páginas consecutivas
 * para evitar llenar la pantalla con demasiados botones.
 */
function getVisiblePages(currentPage, lastPage) {

    const maxVisiblePages = 5;

    // Calcular la primera página visible.
    const start = Math.max(
        1,
        Math.min(
            currentPage - 2,
            lastPage - maxVisiblePages + 1
        )
    );

    // Calcular la última página visible.
    const end = Math.min(
        lastPage,
        start + maxVisiblePages - 1
    );

    // Generar el arreglo de páginas.
    return Array.from(
        { length: Math.max(0, end - start + 1) },
        (_, index) => start + index
    );
}


/**
 * Componente reutilizable de paginación.
 *
 * pagination: Información enviada por Laravel.
 * onPageChange: Función para cambiar de página.
 * disabled: Deshabilita los controles durante una consulta.
 */
function Pagination({
    pagination,
    onPageChange,
    disabled = false,
}) {

    // Obtener los datos de paginación.
    const {
        current_page: currentPage,
        last_page: lastPage,
        total,
        from,
        to,
    } = pagination;


    // Generar los números de página visibles.
    const pages = getVisiblePages(
        currentPage,
        lastPage
    );


    // Determinar si estamos en los extremos.
    const isFirstPage = currentPage <= 1;

    const isLastPage = currentPage >= lastPage;


    return (

        <div className="d-flex flex-wrap
            justify-content-between align-items-center gap-3">

            {/* Información de los registros visibles */}
            <small className="text-muted">

                {total > 0
                    ? `Mostrando ${from} al ${to} de ${total} registros`
                    : 'Total: 0 registros'
                }

            </small>


            {/* Controles de navegación */}
            {lastPage > 1 && (

                <nav aria-label="Paginación de registros">

                    <ul className="pagination pagination-sm
                        flex-wrap mb-0">

                        {/* Ir a la primera página */}
                        <li className={`page-item ${
                            disabled || isFirstPage
                                ? 'disabled'
                                : ''
                        }`}>

                            <button
                                type="button"
                                className="page-link"
                                onClick={() => onPageChange(1)}
                                disabled={disabled || isFirstPage}
                                aria-label="Primera página"
                            >
                                <i className="bi bi-chevron-double-left" />
                            </button>

                        </li>


                        {/* Retroceder una página */}
                        <li className={`page-item ${
                            disabled || isFirstPage
                                ? 'disabled'
                                : ''
                        }`}>

                            <button
                                type="button"
                                className="page-link"
                                onClick={() =>
                                    onPageChange(currentPage - 1)
                                }
                                disabled={disabled || isFirstPage}
                                aria-label="Página anterior"
                            >
                                <i className="bi bi-chevron-left" />
                            </button>

                        </li>


                        {/* Generar botones numéricos */}
                        {pages.map((page) => (

                            <li
                                key={page}
                                className={`page-item ${
                                    page === currentPage
                                        ? 'active'
                                        : ''
                                } ${disabled ? 'disabled' : ''}`}
                            >

                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => onPageChange(page)}
                                    disabled={
                                        disabled ||
                                        page === currentPage
                                    }
                                    aria-label={`Página ${page}`}
                                    aria-current={
                                        page === currentPage
                                            ? 'page'
                                            : undefined
                                    }
                                >

                                    {page}

                                </button>

                            </li>

                        ))}


                        {/* Avanzar una página */}
                        <li className={`page-item ${
                            disabled || isLastPage
                                ? 'disabled'
                                : ''
                        }`}>

                            <button
                                type="button"
                                className="page-link"
                                onClick={() =>
                                    onPageChange(currentPage + 1)
                                }
                                disabled={disabled || isLastPage}
                                aria-label="Página siguiente"
                            >
                                <i className="bi bi-chevron-right" />
                            </button>

                        </li>


                        {/* Ir a la última página */}
                        <li className={`page-item ${
                            disabled || isLastPage
                                ? 'disabled'
                                : ''
                        }`}>

                            <button
                                type="button"
                                className="page-link"
                                onClick={() =>
                                    onPageChange(lastPage)
                                }
                                disabled={disabled || isLastPage}
                                aria-label="Última página"
                            >
                                <i className="bi bi-chevron-double-right" />
                            </button>

                        </li>

                    </ul>

                </nav>

            )}


            {/* Información de la página actual */}
            <small className="text-muted">

                Página {currentPage} de {lastPage}

            </small>

        </div>

    );

}

export default Pagination;