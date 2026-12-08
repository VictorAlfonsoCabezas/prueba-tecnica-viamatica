// Importamos nuestra instancia personalizada de Axios.
// Esta instancia contiene la URL base, el token
// de autenticación y los interceptores HTTP.

import api from '../api/axios';


/**
 * ==========================================================
 * SERVICIO: userService
 * ==========================================================
 *
 * Centraliza las peticiones HTTP relacionadas
 * con la administración de usuarios.
 *
 * Responsabilidades:
 *
 * - Consultar usuarios.
 * - Consultar un usuario específico.
 * - Crear usuarios.
 * - Actualizar usuarios.
 * - Eliminar usuarios.
 * - Enviar filtros y parámetros de paginación.
 */

const userService = {


    /*
    |--------------------------------------------------------------------------
    | Listar usuarios
    |--------------------------------------------------------------------------
    |
    | Método HTTP: GET
    | Endpoint: /api/users
    |
    */

    async getUsers(filters = {}, signal) {

        // Construimos los parámetros aceptados
        // por nuestro controlador de Laravel.

        const params = {

            page: filters.page ?? 1,

            per_page: filters.per_page ?? 10,

            sort_by: filters.sort_by ?? 'id',

            sort_direction: filters.sort_direction ?? 'desc',

        };


        // Agregamos la búsqueda únicamente
        // cuando contiene información.

        if (filters.search?.trim()) {

            params.search = filters.search.trim();

        }


        // Agregamos el estado únicamente
        // cuando se ha seleccionado un filtro.

        if (filters.status) {

            params.status = filters.status;

        }


        // Ejecutamos la petición HTTP.
        // Axios convierte params en parámetros de URL.
        // signal permite cancelar peticiones anteriores.

        const response = await api.get('/users', {

            params,

            signal,

        });


        // Retornamos el cuerpo JSON de Laravel.

        return response.data;

    },


    /*
    |--------------------------------------------------------------------------
    | Consultar un usuario específico
    |--------------------------------------------------------------------------
    |
    | Método HTTP: GET
    | Endpoint: /api/users/{user}
    |
    */

    async getUserById(userId) {

        const response = await api.get(

            `/users/${userId}`

        );

        return response.data;

    },


    /*
    |--------------------------------------------------------------------------
    | Crear un usuario
    |--------------------------------------------------------------------------
    |
    | Método HTTP: POST
    | Endpoint: /api/users
    |
    */

    async createUser(userData) {

        // userData contiene los datos del formulario
        // que serán validados por StoreUserRequest.

        const response = await api.post(

            '/users',

            userData

        );

        return response.data;

    },


    /*
    |--------------------------------------------------------------------------
    | Actualizar un usuario
    |--------------------------------------------------------------------------
    |
    | Método HTTP: PUT
    | Endpoint: /api/users/{user}
    |
    */

    async updateUser(userId, userData) {

        // Enviamos el identificador del usuario
        // y los datos que deseamos actualizar.

        const response = await api.put(

            `/users/${userId}`,

            userData

        );

        return response.data;

    },


    /*
    |--------------------------------------------------------------------------
    | Eliminar un usuario
    |--------------------------------------------------------------------------
    |
    | Método HTTP: DELETE
    | Endpoint: /api/users/{user}
    |
    */

    async deleteUser(userId) {

        // Laravel administra la eliminación lógica
        // y las reglas de negocio correspondientes.

        const response = await api.delete(

            `/users/${userId}`

        );

        return response.data;

    },

    // Desbloquear una cuenta de usuario.
    async unlockUser(userId) {

        const response = await api.patch(
            `/users/${userId}/unlock`
        );

        return response.data;

    },

    // Importar usuarios mediante un archivo CSV.
    async importUsers(file) {

        // FormData permite enviar archivos al backend.
        const formData = new FormData();

        formData.append('file', file);

        const response = await api.post(
            '/users/import',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },

                // Tiempo de espera específico para la importación.
                timeout: 120000,
            }
        );

        return response.data;
    },

};


// Exportamos el servicio para reutilizarlo
// desde hooks y componentes de React.

export default userService;