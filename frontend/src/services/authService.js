import api from '../api/axios';

const authService = {

    // Iniciar sesión.
    login: async (credentials) => {
        const response = await api.post('/login', credentials);
        return response.data;
    },

    // Obtener usuario autenticado.
    me: async () => {
        const response = await api.get('/me');
        return response.data;
    },

    // Cerrar sesión.
    logout: async () => {
        const response = await api.post('/logout');
        return response.data;
    },

    // Solicitar recuperación de contraseña.
    forgotPassword: async (email) => {
        const response = await api.post('/forgot-password', {
            email,
        });

        return response.data;
    },

    // Restablecer contraseña.
    resetPassword: async (data) => {
        const response = await api.post('/reset-password', data);
        return response.data;
    },
};

export default authService;