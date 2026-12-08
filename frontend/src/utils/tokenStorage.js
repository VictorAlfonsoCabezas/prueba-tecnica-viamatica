// Clave utilizada para identificar el token
// dentro del almacenamiento del navegador.
const TOKEN_KEY = 'viamatica_access_token';

/**
 * Almacena el token de autenticación.
 *
 * @param {string} token Token generado por Laravel.
 */
export const setToken = (token) => {
    sessionStorage.setItem(TOKEN_KEY, token);
};

/**
 * Recupera el token almacenado.
 *
 * @returns {string|null} Token de autenticación.
 */
export const getToken = () => {
    return sessionStorage.getItem(TOKEN_KEY);
};

/**
 * Elimina el token del navegador.
 * Se utilizará durante el cierre de sesión.
 */
export const removeToken = () => {
    sessionStorage.removeItem(TOKEN_KEY);
};

/**
 * Verifica si existe un token almacenado.
 *
 * @returns {boolean} Indica si existe un token.
 */
export const hasToken = () => {
    return Boolean(getToken());
};