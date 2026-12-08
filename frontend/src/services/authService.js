// Importamos nuestra instancia personalizada de Axios.
//
// Esta instancia ya contiene:
// - La URL base de Laravel.
// - El tiempo máximo de espera.
// - El interceptor de peticiones.
// - El interceptor de respuestas.
// - La asignación automática del token Bearer.
import api from '../api/axios';


/**
 * Servicio de autenticación.
 *
 * Centraliza todas las peticiones relacionadas
 * con la autenticación de usuarios.
 */
const authService = {

    /**
     * Iniciar sesión en el sistema.
     *
     * @param {Object} credentials
     * Credenciales ingresadas por el usuario.
     *
     * @returns {Promise<Object>}
     * Respuesta de autenticación generada por Laravel.
     */
    login: async (credentials) => {

        // Enviamos las credenciales al endpoint
        // POST /api/login de nuestro backend.
        const response = await api.post(
            '/login',
            credentials
        );

        // Retornamos únicamente el contenido JSON
        // enviado por Laravel.
        return response.data;

    },


    /**
     * Obtener los datos del usuario autenticado.
     *
     * Permite recuperar la información del usuario
     * y verificar que su sesión continúa activa.
     *
     * @returns {Promise<Object>}
     * Información del usuario autenticado.
     */
    me: async () => {

        // Realizamos una petición GET al endpoint
        // /api/me.
        //
        // El interceptor de Axios agregará
        // automáticamente el token Bearer.
        const response = await api.get('/me');

        // Retornamos los datos enviados por Laravel.
        return response.data;

    },


    /**
     * Cerrar la sesión del usuario autenticado.
     *
     * Laravel será responsable de cerrar la sesión
     * y revocar el token correspondiente.
     *
     * @returns {Promise<Object>}
     * Respuesta del cierre de sesión.
     */
    logout: async () => {

        // Enviamos una petición POST al endpoint
        // /api/logout.
        //
        // Axios agregará automáticamente el token
        // del usuario autenticado.
        const response = await api.post('/logout');

        // Retornamos la respuesta del backend.
        return response.data;

    },

};


// Exportamos el servicio para que pueda utilizarse
// desde cualquier componente de nuestra aplicación.
export default authService;