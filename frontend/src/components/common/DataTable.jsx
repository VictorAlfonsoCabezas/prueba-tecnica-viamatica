/**
 * Componente reutilizable para mostrar tablas.
 *
 * @param {Array} columns - Configuración de columnas.
 * @param {Array} data - Registros que se mostrarán.
 * @param {string} rowKey - Identificador único del registro.
 * @param {string} emptyMessage - Mensaje sin registros.
 */
function DataTable({
    columns = [],
    data = [],
    rowKey = 'id',
    emptyMessage = 'No se encontraron registros.',
}) {

    return (

        // Permite desplazamiento horizontal en pantallas pequeñas.
        <div className="table-responsive">

            <table className="table table-hover align-middle mb-0">

                {/* Encabezado dinámico de la tabla */}
                <thead className="table-light">

                    <tr>

                        {columns.map((column) => (

                            <th
                                key={column.key}
                                scope="col"
                                className={column.headerClassName ?? ''}
                            >

                                {column.label}

                            </th>

                        ))}

                    </tr>

                </thead>

                {/* Contenido dinámico de la tabla */}
                <tbody>

                    {data.length === 0 ? (

                        // Mostrar mensaje cuando no existen registros.
                        <tr>

                            <td
                                colSpan={columns.length}
                                className="text-center text-muted py-5"
                            >

                                {emptyMessage}

                            </td>

                        </tr>

                    ) : (

                        // Recorrer todos los registros recibidos.
                        data.map((row) => (

                            <tr key={row[rowKey]}>

                                {/* Generar las celdas de cada registro */}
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