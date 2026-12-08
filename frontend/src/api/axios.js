// Importamos Axios para realizar peticiones HTTP.
import axios from 'axios';

// Importamos las funciones encargadas de administrar
// el token de autenticación.
import {
    getToken,
    removeToken
} from '../utils/tokenStorage';

/**
 * Creamos una instancia personalizada de Axios.
 *
 * Esta instancia será reutilizada por todos
 * los servicios de nuestra aplicación.
 */
const api = axios.create({

    // Dirección principal de nuestra API Laravel.
    baseURL: import.meta.env.VITE_API_URL,

    // Tiempo máximo de espera de una petición.
    // 15000 milisegundos equivalen a 15 segundos.
    timeout: 15000,

    // Indicamos que esperamos respuestas JSON.
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    },

});

/**
 * INTERCEPTOR DE PETICIONES
 *
 * Se ejecuta antes de enviar cualquier
 * petición HTTP hacia Laravel.
 */
api.interceptors.request.use(

    (config) => {

        // Recuperamos el token almacenado.
        const token = getToken();

        // Si existe un token, lo agregamos
        // al encabezado Authorization.
        if (token) {

            config.headers.Authorization = `Bearer ${token}`;

        }

        // Retornamos la configuración modificada
        // para continuar con la petición HTTP.
        return config;

    },

    (error) => {

        // Si ocurre un error preparando la petición,
        // rechazamos la promesa para que pueda manejarse.
        return Promise.reject(error);

    }

);

/**
 * INTERCEPTOR DE RESPUESTAS
 *
 * Se ejecuta cuando Laravel devuelve una respuesta,
 * independientemente de si fue exitosa o fallida.
 */
api.interceptors.response.use(

    (response) => {

        // Si la petición fue exitosa,
        // retornamos la respuesta completa.
        return response;

    },

    (error) => {

        // Obtenemos el código HTTP de la respuesta.
        // Puede no existir si el servidor está apagado
        // o si ocurre un problema de conexión.
        const status = error.response?.status;

        // Verificamos si la petición fue enviada
        // utilizando un token de autenticación.
        const authorization =
            error.config?.headers?.Authorization;

        // HTTP 401: token inválido, expirado o revocado.
        if (status === 401 && authorization) {

            // Eliminamos el token únicamente si corresponde
            // a la sesión que tenemos almacenada actualmente.
            if (authorization === `Bearer ${getToken()}`) {

                removeToken();

                // Notificamos que la sesión dejó de ser válida.
                // Posteriormente AuthContext escuchará este evento.
                window.dispatchEvent(
                    new Event('auth:unauthorized')
                );

            }

        }

        // Retornamos el error para que cada componente
        // pueda mostrar los mensajes correspondientes.
        return Promise.reject(error);

    }

);

// Exportamos nuestra instancia personalizada.
export default api;