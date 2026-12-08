// Importamos los hooks necesarios de React.
import { useState, useEffect } from 'react';

// Importamos Axios para identificar peticiones canceladas.
import axios from 'axios';

// Importamos nuestro servicio HTTP de usuarios.
import userService from '../services/userService';


/**
 * ==========================================================
 * CONFIGURACIÓN INICIAL DE LOS FILTROS
 * ==========================================================
 *
 * Estos valores coinciden con los parámetros
 * aceptados por el controlador de Laravel.
 */

const INITIAL_FILTERS = {

    search: '',

    status: '',

    page: 1,

    per_page: 10,

    sort_by: 'id',

    sort_direction: 'desc',

};


/**
 * ==========================================================
 * CONFIGURACIÓN INICIAL DE LA PAGINACIÓN
 * ==========================================================
 *
 * Representa el estado anterior a la primera
 * consulta realizada al backend.
 */

const INITIAL_PAGINATION = {

    current_page: 1,

    last_page: 1,

    per_page: 10,

    total: 0,

    from: null,

    to: null,

};


/**
 * ==========================================================
 * HOOK PERSONALIZADO: useUsers
 * ==========================================================
 *
 * Responsabilidades:
 *
 * - Consultar usuarios desde Laravel.
 * - Administrar el estado de carga.
 * - Gestionar errores HTTP.
 * - Administrar filtros y búsqueda.
 * - Controlar la paginación.
 * - Administrar el ordenamiento.
 * - Cancelar peticiones anteriores.
 * - Permitir recargar la información.
 */

export function useUsers() {

    /*
    |--------------------------------------------------------------------------
    | Estados del hook
    |--------------------------------------------------------------------------
    */

    // Almacena los usuarios recuperados desde Laravel.

    const [users, setUsers] = useState([]);


    // Indica si existe una petición pendiente.

    const [loading, setLoading] = useState(true);


    // Almacena los mensajes de error.

    const [error, setError] = useState(null);


    // Almacena los errores de validación HTTP 422.

    const [validationErrors, setValidationErrors] = useState({});


    // Almacena la información de paginación.

    const [pagination, setPagination] = useState(
        INITIAL_PAGINATION
    );


    // Almacena los filtros enviados al backend.

    const [filters, setFilters] = useState(
        INITIAL_FILTERS
    );


    // Permite ejecutar nuevamente una consulta
    // aunque los filtros no hayan cambiado.

    const [reloadKey, setReloadKey] = useState(0);


    /*
    |--------------------------------------------------------------------------
    | Consultar usuarios
    |--------------------------------------------------------------------------
    |
    | El efecto se ejecuta:
    |
    | - Al montar el componente.
    | - Cuando cambian los filtros.
    | - Cuando se solicita una recarga.
    |
    */

    useEffect(() => {

        // Creamos un controlador para cancelar
        // la petición HTTP cuando sea necesario.

        const controller = new AbortController();


        // Permite identificar si el efecto
        // continúa siendo válido.

        let active = true;


        // Ejecutamos la consulta al servicio.

        userService
            .getUsers(filters, controller.signal)

            .then((response) => {

                // Ignoramos respuestas de efectos anteriores.

                if (!active) {

                    return;

                }


                // Verificamos que Laravel devuelva
                // la estructura esperada.

                if (
                    !Array.isArray(response?.data) ||
                    !response?.meta
                ) {

                    throw new Error(
                        'La respuesta de usuarios tiene un formato inesperado.'
                    );

                }


                // Almacenamos los usuarios recuperados.

                setUsers(response.data);


                // Almacenamos la información
                // de paginación enviada por Laravel.

                setPagination({

                    current_page:
                        response.meta.current_page,

                    last_page:
                        response.meta.last_page,

                    per_page:
                        response.meta.per_page,

                    total:
                        response.meta.total,

                    from:
                        response.meta.from,

                    to:
                        response.meta.to,

                });


                // Limpiamos los errores anteriores.

                setError(null);

                setValidationErrors({});

            })

            .catch((requestError) => {

                // Ignoramos peticiones canceladas
                // o efectos que ya no están activos.

                if (
                    !active ||
                    axios.isCancel(requestError)
                ) {

                    return;

                }


                // Recuperamos el código HTTP.

                const status =
                    requestError.response?.status;


                // Recuperamos la respuesta de Laravel.

                const responseData =
                    requestError.response?.data;


                // Eliminamos resultados anteriores
                // para no mostrar datos desactualizados.

                setUsers([]);

                setPagination({

                    ...INITIAL_PAGINATION,

                    current_page: filters.page,

                    per_page: filters.per_page,

                });

                setValidationErrors({});


                /*
                |------------------------------------------
                | Gestionar errores HTTP
                |------------------------------------------
                */

                switch (status) {

                    case 401:

                        setError(
                            'Tu sesión ha expirado. Inicia sesión nuevamente.'
                        );

                        break;


                    case 403:

                        setError(
                            'No tienes permisos para consultar usuarios.'
                        );

                        break;


                    case 422:

                        setError(
                            responseData?.message ??
                            'Los parámetros de búsqueda no son válidos.'
                        );

                        setValidationErrors(
                            responseData?.errors ?? {}
                        );

                        break;


                    case 429:

                        setError(
                            'Demasiadas solicitudes. Intenta nuevamente en unos momentos.'
                        );

                        break;


                    case 500:

                        setError(
                            'Ocurrió un error interno en el servidor.'
                        );

                        break;


                    default:

                        if (axios.isAxiosError(requestError)) {

                            setError(

                                requestError.response

                                    ? 'No fue posible consultar los usuarios.'

                                    : 'No fue posible establecer comunicación con el servidor.'

                            );

                        } else {

                            setError(
                                requestError.message ??
                                'Ocurrió un error inesperado.'
                            );

                        }

                        break;

                }

            })

            .finally(() => {

                // Finalizamos el estado de carga
                // únicamente si el efecto sigue activo.

                if (active) {

                    setLoading(false);

                }

            });


        /*
        |--------------------------------------------------
        | Limpieza del efecto
        |--------------------------------------------------
        |
        | Cancelamos la petición cuando cambian los filtros
        | o cuando el componente se desmonta.
        |
        */

        return () => {

            active = false;

            controller.abort();

        };

    }, [filters, reloadKey]);


    /*
    |--------------------------------------------------------------------------
    | Preparar una nueva consulta
    |--------------------------------------------------------------------------
    */

    const prepareRequest = () => {

        setLoading(true);

        setError(null);

        setValidationErrors({});

    };


    /*
    |--------------------------------------------------------------------------
    | Cambiar de página
    |--------------------------------------------------------------------------
    */

    const changePage = (page) => {

        // Validamos que la página solicitada exista.

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            page > pagination.last_page ||
            page === filters.page
        ) {

            return;

        }


        prepareRequest();


        setFilters((previousFilters) => ({

            ...previousFilters,

            page,

        }));

    };


    /*
    |--------------------------------------------------------------------------
    | Cambiar cantidad de registros por página
    |--------------------------------------------------------------------------
    */

    const changePerPage = (perPage) => {

        const value = Number(perPage);


        // Laravel acepta entre 1 y 100 registros.

        if (
            !Number.isInteger(value) ||
            value < 1 ||
            value > 100 ||
            value === filters.per_page
        ) {

            return;

        }


        prepareRequest();


        setFilters((previousFilters) => ({

            ...previousFilters,

            per_page: value,

            page: 1,

        }));

    };


    /*
    |--------------------------------------------------------------------------
    | Aplicar filtros de búsqueda
    |--------------------------------------------------------------------------
    */

    const applyFilters = (newFilters) => {

        prepareRequest();


        setFilters((previousFilters) => ({

            ...previousFilters,

            search:
                newFilters.search ??
                previousFilters.search,

            status:
                newFilters.status ??
                previousFilters.status,

            // Regresamos a la primera página
            // cuando aplicamos nuevos filtros.

            page: 1,

        }));

    };


    /*
    |--------------------------------------------------------------------------
    | Cambiar ordenamiento
    |--------------------------------------------------------------------------
    */

    const changeSort = (sortBy) => {

        // Campos permitidos por Laravel.

        const allowedFields = [

            'id',

            'name',

            'username',

            'email',

            'status',

            'created_at',

        ];


        if (!allowedFields.includes(sortBy)) {

            return;

        }


        prepareRequest();


        setFilters((previousFilters) => ({

            ...previousFilters,

            sort_by: sortBy,

            // Si seleccionamos nuevamente la misma
            // columna, invertimos el orden.

            sort_direction:

                previousFilters.sort_by === sortBy &&
                previousFilters.sort_direction === 'asc'

                    ? 'desc'

                    : 'asc',

            page: 1,

        }));

    };


    /*
    |--------------------------------------------------------------------------
    | Restablecer filtros
    |--------------------------------------------------------------------------
    */

    const resetFilters = () => {

        prepareRequest();


        // Creamos un nuevo objeto para garantizar
        // que React detecte el cambio de estado.

        setFilters({

            ...INITIAL_FILTERS,

        });

    };


    /*
    |--------------------------------------------------------------------------
    | Recargar usuarios
    |--------------------------------------------------------------------------
    */

    const reload = () => {

        prepareRequest();


        // Modificamos reloadKey para ejecutar
        // nuevamente el efecto de consulta.

        setReloadKey(
            (previousKey) => previousKey + 1
        );

    };


    /*
    |--------------------------------------------------------------------------
    | Información pública del hook
    |--------------------------------------------------------------------------
    |
    | Exponemos únicamente los estados y funciones
    | que necesitan los componentes consumidores.
    |
    */

    return {

        // Estados.

        users,

        loading,

        error,

        validationErrors,

        pagination,

        filters,


        // Funciones.

        changePage,

        changePerPage,

        applyFilters,

        changeSort,

        resetFilters,

        reload,

    };

}