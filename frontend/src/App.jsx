// Componente principal de nuestra aplicación.
function App() {

    // Obtenemos el nombre de la aplicación
    // desde las variables de entorno.
    const appName = import.meta.env.VITE_APP_NAME;

    // Obtenemos la dirección de nuestra API.
    const apiUrl = import.meta.env.VITE_API_URL;

    // Retornamos la interfaz gráfica del componente.
    return (
        <div className="container min-vh-100 d-flex
                        justify-content-center align-items-center">

            <div className="card shadow-sm border-0 p-5 text-center">

                {/* Icono principal de la aplicación */}
                <i className="bi bi-code-slash display-1 text-primary"></i>

                {/* Nombre de la aplicación */}
                <h1 className="mt-3">
                    {appName}
                </h1>

                <p className="text-muted">
                    Sistema de administración de usuarios
                </p>

                <hr />

                {/* Indicador de configuración del frontend */}
                <div className="alert alert-success">
                    <i className="bi bi-check-circle me-2"></i>
                    Frontend configurado correctamente
                </div>

                {/* Dirección del backend configurado */}
                <small className="text-muted">
                    API: {apiUrl}
                </small>

                <p className="mt-3 mb-0">
                    Laravel + React
                </p>

            </div>
        </div>
    );
}

// Exportamos el componente para utilizarlo
// desde nuestro archivo main.jsx.
export default App;