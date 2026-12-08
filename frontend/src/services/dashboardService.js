import api from '../api/axios';

const dashboardService = {

    // Consultar los indicadores calculados por Laravel.
    async getStatistics(signal) {

        const response = await api.get(
            '/dashboard/statistics',
            {
                signal,
            }
        );

        return response.data;
    },
};

export default dashboardService;