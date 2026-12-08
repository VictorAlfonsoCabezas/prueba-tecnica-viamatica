// Importamos useState para administrar
// el resultado de nuestra prueba.
import { useState } from 'react';

// Importamos nuestra instancia centralizada de Axios.
import api from './api/axios';

function App() {

    // Estado encargado de almacenar el mensaje.
    const [message, setMessage] = useState('');

    // Estado encargado de controlar la carga.
    const [loading, setLoading] = useState(false);

    // Estado encargado de controlar el tipo de alerta.
    const [alertType, setAlertType] = useState('info');

    /**
     * Realiza una petición al backend Laravel.
     *
     * Enviamos un formulario de login vacío para
     * comprobar que Laravel recibe la petición
     * y ejecuta sus validaciones.
     */
    const testConnection = async () => {

        // Activamos el indicador de carga.
        setLoading(true);

        // Limpiamos los mensajes anteriores.
        setMessage('');

        try {

            // Enviamos una petición POST sin credenciales.
            const response = await api.post('/login', {});

            setAlertType('warning');

            setMessage(
                `Laravel respondió con HTTP ${response.status}. ` +
                'Revisar las validaciones del login.'
            );

        } catch (error) {

            // Verificamos si Laravel devolvió
            // una respuesta HTTP.
            if (error.response) {

                const status = error.response.status;

                // Un error 422 confirma que Laravel recibió
                // la petición y rechazó los campos vacíos.
                if (status === 422) {

                    setAlertType('success');

                    setMessage(
                        'Conexión exitosa con Laravel. ' +
                        'Validación HTTP 422 recibida correctamente.'
                    );

                } else {

                    setAlertType('warning');

                    setMessage(
                        `Laravel respondió con HTTP ${status}.`
                    );

                }

            } else {

                // No recibimos una respuesta HTTP accesible.
                // Puede tratarse de CORS, timeout o conexión.
                setAlertType('danger');

                setMessage(
                    'No fue posible comunicarse con Laravel.'
                );

            }

        } finally {

            // Desactivamos la carga independientemente
            // del resultado de la petición.
            setLoading(false);

        }

    };

    return (

        <div className="container min-vh-100 d-flex
                        justify-content-center align-items-center">

            <div className="card shadow-sm border-0 p-5 text-center">

                {/* Icono principal */}
                <i className="bi bi-code-slash display-1 text-primary"></i>

                <h1 className="mt-3">
                    {import.meta.env.VITE_APP_NAME}
                </h1>

                <p className="text-muted">
                    Sistema de administración de usuarios
                </p>

                <hr />

                {/* Botón para ejecutar la prueba */}
                <button
                    className="btn btn-primary"
                    onClick={testConnection}
                    disabled={loading}
                >

                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Conectando...
                        </>
                    ) : (
                        <>
                            <i className="bi bi-plug me-2"></i>
                            Probar conexión con Laravel
                        </>
                    )}

                </button>

                {/* Mostramos el mensaje de la respuesta */}
                {message && (

                    <div
                        className={`alert alert-${alertType} mt-3`}
                        role="alert"
                    >
                        {message}
                    </div>

                )}

                {/* Mostramos la URL configurada */}
                <small className="text-muted mt-3">
                    API: {import.meta.env.VITE_API_URL}
                </small>

            </div>

        </div>

    );

}

export default App;