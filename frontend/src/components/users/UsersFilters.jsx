import { useState } from 'react';

/**
 * Componente encargado de administrar los filtros
 * del listado de usuarios.
 */
function UsersFilters({
    filters,
    loading,
    onApplyFilters,
    onResetFilters,
    onPerPageChange,
}) {

    // Estados locales del formulario.
    // Escribir en estos campos no ejecuta peticiones HTTP.
    const [search, setSearch] = useState(filters.search);

    const [status, setStatus] = useState(filters.status);


    /**
     * Aplicar los filtros seleccionados.
     */
    const handleSubmit = (event) => {

        // Evitar que el formulario recargue el navegador.
        event.preventDefault();

        // Enviar los valores al componente padre.
        onApplyFilters({
            search: search.trim(),
            status: status,
        });

    };


    /**
     * Restablecer los filtros del formulario.
     */
    const handleReset = () => {

        // Limpiar los estados locales.
        setSearch('');

        setStatus('');

        // Restablecer los filtros del hook.
        onResetFilters();

    };


    return (

        <form
            onSubmit={handleSubmit}
            className="mb-4"
        >

            <div className="row g-3">

                {/* ==================================
                    CAMPO DE BÚSQUEDA
                    ================================== */}

                <div className="col-12 col-md-6">

                    <label
                        htmlFor="user-search"
                        className="form-label"
                    >
                        Buscar usuario
                    </label>

                    <div className="input-group">

                        <span className="input-group-text">
                            <i className="bi bi-search" />
                        </span>

                        <input
                            id="user-search"
                            type="text"
                            className="form-control"
                            placeholder="Nombre, usuario, correo o identificación"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            maxLength={100}
                            disabled={loading}
                        />

                    </div>

                </div>


                {/* ==================================
                    FILTRO POR ESTADO
                    ================================== */}

                <div className="col-12 col-md-3">

                    <label
                        htmlFor="user-status"
                        className="form-label"
                    >
                        Estado
                    </label>

                    <select
                        id="user-status"
                        className="form-select"
                        value={status}
                        onChange={(event) =>
                            setStatus(event.target.value)
                        }
                        disabled={loading}
                    >

                        <option value="">Todos</option>

                        <option value="ACTIVE">
                            Activo
                        </option>

                        <option value="INACTIVE">
                            Inactivo
                        </option>

                        <option value="LOCKED">
                            Bloqueado
                        </option>

                    </select>

                </div>


                {/* ==================================
                    REGISTROS POR PÁGINA
                    ================================== */}

                <div className="col-12 col-md-3">

                    <label
                        htmlFor="user-per-page"
                        className="form-label"
                    >
                        Registros por página
                    </label>

                    <select
                        id="user-per-page"
                        className="form-select"
                        value={filters.per_page}
                        onChange={(event) =>
                            onPerPageChange(
                                Number(event.target.value)
                            )
                        }
                        disabled={loading}
                    >

                        <option value="10">10</option>

                        <option value="25">25</option>

                        <option value="50">50</option>

                        <option value="100">100</option>

                    </select>

                </div>


                {/* ==================================
                    BOTONES DE BÚSQUEDA
                    ================================== */}

                <div className="col-12">

                    <div className="d-flex flex-wrap gap-2">

                        {/* Ejecutar la búsqueda. */}
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >

                            <i className="bi bi-search me-2" />

                            Buscar

                        </button>


                        {/* Restablecer todos los filtros. */}
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={handleReset}
                            disabled={loading}
                        >

                            <i className="bi bi-eraser me-2" />

                            Limpiar filtros

                        </button>

                    </div>

                </div>

            </div>

        </form>

    );

}

export default UsersFilters;