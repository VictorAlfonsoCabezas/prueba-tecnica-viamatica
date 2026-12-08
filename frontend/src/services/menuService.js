import api from '../api/axios';

const menuService = {

    /**
     * Obtener las opciones de menú autorizadas
     * para el usuario autenticado.
     */
    async getMenu(signal) {

        // Axios agrega automáticamente el token
        // mediante el interceptor existente.
        const response = await api.get('/menu', {
            signal,
        });

        return response.data;
    },
};

export default menuService;