/**
 * Componente genérico para mostrar tablas reutilizables.
 *
 * Permite personalizar columnas, celdas y ordenamiento.
 */
function DataTable({
    columns = [],
    data = [],
    rowKey = 'id',
    emptyMessage = 'No se encontraron registros.',

    // Nuevas propiedades para el ordenamiento.
    sortBy = null,
    sortDirection = 'asc',
    onSort,
    loading = false,
}) {

    /**
     * Determinar el icono de ordenamiento de una columna.
     */
    const getSortIcon = (columnKey) => {

        // La columna no está ordenada actualmente.
        if (sortBy !== columnKey) {
            return 'bi-arrow-down-up';
        }

        // Mostrar la dirección del ordenamiento.
        return sortDirection === 'asc'
            ? 'bi-arrow-up'
            : 'bi-arrow-down';

    };


    return (

        <div className="table-responsive">

            <table className="table table-hover align-middle mb-0">

                {/* Encabezados de la tabla */}
                <thead className="table-light">

                    <tr>

                        {columns.map((column) => {

                            // Verificar si la columna admite ordenamiento.
                            const isSortable =
                                column.sortable && typeof onSort === 'function';

                            // Verificar si es la columna ordenada actualmente.
                            const isSorted =
                                isSortable && sortBy === column.key;

                            return (

                                <th
                                    key={column.key}
                                    scope="col"
                                    className={column.headerClassName ?? ''}
                                    aria-sort={
                                        isSortable
                                            ? isSorted
                                                ? sortDirection === 'asc'
                                                    ? 'ascending'
                                                    : 'descending'
                                                : 'none'
                                            : undefined
                                    }
                                >

                                    {isSortable ? (

                                        // Encabezado interactivo.
                                        <button
                                            type="button"
                                            className="btn btn-link text-dark
                                                       text-decoration-none
                                                       fw-semibold p-0
                                                       d-inline-flex
                                                       align-items-center gap-2"
                                            onClick={() => onSort(column.key)}
                                            disabled={loading}
                                        >

                                            {column.label}

                                            <i
                                                className={`bi ${
                                                    getSortIcon(column.key)
                                                } ${
                                                    isSorted
                                                        ? 'text-primary'
                                                        : 'text-muted'
                                                }`}
                                                aria-hidden="true"
                                            />

                                        </button>

                                    ) : (

                                        // Encabezado sin ordenamiento.
                                        column.label

                                    )}

                                </th>

                            );

                        })}

                    </tr>

                </thead>


                {/* Registros de la tabla */}
                <tbody>

                    {data.length === 0 ? (

                        <tr>

                            <td
                                colSpan={columns.length}
                                className="text-center text-muted py-5"
                            >

                                {emptyMessage}

                            </td>

                        </tr>

                    ) : (

                        // Recorrer los registros recibidos.
                        data.map((row) => (

                            <tr key={row[rowKey]}>

                                {columns.map((column) => (

                                    <td
                                        key={column.key}
                                        className={column.className ?? ''}
                                    >

                                        {
                                            column.render
                                                ? column.render(row)
                                                : row[column.key] ?? '—'
                                        }

                                    </td>

                                ))}

                            </tr>

                        ))

                    )}

                </tbody>

            </table>

        </div>

    );

}

export default DataTable;