import { useState, useEffect } from 'react';
import axios from 'axios';
import menuService from '../services/menuService';

function useMenu() {

    // Opciones autorizadas del menú.
    const [menu, setMenu] = useState([]);

    // Estado de carga.
    const [loading, setLoading] = useState(true);

    // Mensaje de error.
    const [error, setError] = useState('');

    // Permite volver a consultar el menú.
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {

        // Permite cancelar peticiones pendientes.
        const controller = new AbortController();

        let active = true;

        const fetchMenu = async () => {

            try {

                const response = await menuService.getMenu(
                    controller.signal
                );

                if (!active) return;

                // Verificar la estructura de la respuesta.
                if (!Array.isArray(response.data)) {

                    throw new Error(
                        'Respuesta de menú incorrecta.'
                    );
                }

                setMenu(response.data);

                setError('');

            } catch (requestError) {

                // Ignorar peticiones canceladas.
                if (
                    !active ||
                    axios.isCancel(requestError)
                ) {
                    return;
                }

                setMenu([]);

                const status =
                    requestError.response?.status;

                if (status === 401) {

                    setError(
                        'La sesión ha expirado.'
                    );

                } else if (status === 403) {

                    setError(
                        'No tiene permisos para consultar el menú.'
                    );

                } else {

                    setError(
                        'No fue posible cargar las opciones del menú.'
                    );
                }

            } finally {

                if (active) {

                    setLoading(false);
                }
            }
        };

        fetchMenu();

        // Cancelar la petición cuando el componente
        // se desmonte.
        return () => {

            active = false;

            controller.abort();
        };

    }, [reloadKey]);

    /**
     * Volver a consultar las opciones.
     */
    const reload = () => {

        setLoading(true);

        setError('');

        setReloadKey(previous => previous + 1);
    };

    return {
        menu,
        loading,
        error,
        reload,
    };
}

export default useMenu;