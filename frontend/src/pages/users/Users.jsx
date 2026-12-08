/**
 * ==========================================================
 * COMPONENTE: Users
 * ==========================================================
 *
 * Página de administración de usuarios.
 *
 * Responsabilidades:
 *
 * - Presentar el listado de usuarios.
 * - Mostrar los filtros de búsqueda.
 * - Proporcionar acceso a las operaciones CRUD.
 * - Presentar la información recuperada desde Laravel.
 *
 * En esta primera implementación construimos
 * únicamente la estructura visual del módulo.
 */
function Users() {

    return (

        <div className="container-fluid px-0">


            {/* =========================================
                ENCABEZADO DE LA PÁGINA
                ========================================= */}

            <div className="d-flex justify-content-between
                            align-items-center flex-wrap
                            gap-3 mb-4">

                <div>

                    <h1 className="h3 fw-bold mb-1">

                        Usuarios

                    </h1>

                    <p className="text-muted mb-0">

                        Administración de usuarios del sistema.

                    </p>

                </div>


                {/* Botón para registrar nuevos usuarios.
                    Se habilitará al implementar el CRUD. */}

                <button
                    type="button"
                    className="btn btn-primary"
                    disabled
                >

                    <i className="bi bi-person-plus me-2" />

                    Nuevo usuario

                </button>

            </div>


            {/* =========================================
                FILTROS DE BÚSQUEDA
                ========================================= */}

            <div className="card mb-4">

                <div className="card-header bg-white py-3">

                    <h2 className="h6 fw-semibold mb-0">

                        <i className="bi bi-funnel me-2" />

                        Filtros de búsqueda

                    </h2>

                </div>

                <div className="card-body">

                    <div className="row g-3 align-items-end">


                        {/* Campo de búsqueda general. */}

                        <div className="col-12 col-md-6">

                            <label
                                htmlFor="search"
                                className="form-label"
                            >

                                Buscar usuario

                            </label>

                            <div className="input-group">

                                <span className="input-group-text">

                                    <i className="bi bi-search" />

                                </span>

                                <input
                                    id="search"
                                    type="search"
                                    className="form-control"
                                    placeholder="Nombre, usuario, correo o identificación"
                                    disabled
                                />

                            </div>

                        </div>


                        {/* Filtro por estado del usuario. */}

                        <div className="col-12 col-md-3">

                            <label
                                htmlFor="status"
                                className="form-label"
                            >

                                Estado

                            </label>

                            <select
                                id="status"
                                className="form-select"
                                defaultValue=""
                                disabled
                            >

                                <option value="">

                                    Todos los estados

                                </option>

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


                        {/* Botón para aplicar los filtros. */}

                        <div className="col-12 col-md-3">

                            <button
                                type="button"
                                className="btn btn-primary w-100"
                                disabled
                            >

                                <i className="bi bi-search me-2" />

                                Buscar

                            </button>

                        </div>

                    </div>

                </div>

            </div>


            {/* =========================================
                LISTADO DE USUARIOS
                ========================================= */}

            <div className="card">

                <div className="card-header bg-white py-3">

                    <h2 className="h6 fw-semibold mb-0">

                        <i className="bi bi-people me-2" />

                        Listado de usuarios

                    </h2>

                </div>


                {/* Contenedor responsive de la tabla.
                    Permite desplazamiento horizontal
                    en pantallas pequeñas. */}

                <div className="table-responsive">

                    <table className="table table-hover align-middle">

                        <thead>

                            <tr>

                                <th scope="col">ID</th>

                                <th scope="col">Usuario</th>

                                <th scope="col">Nombre completo</th>

                                <th scope="col">Correo electrónico</th>

                                <th scope="col">Estado</th>

                                <th scope="col" className="text-center">

                                    Acciones

                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {/* Estado provisional de la tabla.
                                No mostramos registros ficticios. */}

                            <tr>

                                <td
                                    colSpan={6}
                                    className="text-center py-5"
                                >

                                    <i className="bi bi-people
                                                  display-5
                                                  text-secondary" />

                                    <h3 className="h6 mt-3">

                                        Listado pendiente de integración

                                    </h3>

                                    <p className="text-muted small mb-0">

                                        Los usuarios se recuperarán
                                        desde el servicio de Laravel.

                                    </p>

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>


                {/* Pie de la tabla.
                    Aquí implementaremos la paginación. */}

                <div className="card-footer bg-white py-3">

                    <small className="text-muted">

                        Información pendiente de consulta.

                    </small>

                </div>

            </div>

        </div>

    );

}


// Exportamos la página para registrarla
// dentro del administrador de rutas.
export default Users;