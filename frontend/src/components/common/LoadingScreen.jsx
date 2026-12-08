/**
 * ==========================================================
 * COMPONENTE: LoadingScreen
 * ==========================================================
 *
 * Componente reutilizable encargado de mostrar un indicador
 * visual mientras la aplicación realiza una operación.
 *
 * Puede utilizarse durante:
 *
 * - La verificación de una sesión.
 * - La consulta de información desde la API.
 * - La carga de páginas.
 * - El procesamiento de operaciones.
 *
 * Utiliza Bootstrap para mantener una apariencia consistente
 * con el resto de la aplicación.
 * ==========================================================
 */

function LoadingScreen({
    title = 'Viamatica',
    message = 'Cargando información...',
    description = 'Por favor, espere un momento.',
    fullScreen = true,
}) {

    /**
     * Definimos las clases CSS del contenedor principal.
     *
     * Si fullScreen es verdadero, el componente ocupará
     * como mínimo toda la altura de la ventana.
     *
     * Si es falso, solamente ocupará el espacio necesario
     * dentro del componente que lo contiene.
     */
    const containerClassName = fullScreen
        ? 'min-vh-100 d-flex align-items-center justify-content-center bg-light p-3'
        : 'd-flex align-items-center justify-content-center py-5 px-3';

    /**
     * Renderizamos el componente visual.
     */
    return (

        <div className={containerClassName}>

            {/* Tarjeta principal del indicador de carga. */}
            <div
                className="card border-0 shadow-sm text-center w-100"
                style={{ maxWidth: '420px' }}
            >

                {/* Contenido interno de la tarjeta. */}
                <div
                    className="card-body p-5"
                    role="status"
                    aria-live="polite"
                    aria-atomic="true"
                >

                    {/* Indicador de carga animado de Bootstrap. */}
                    <div
                        className="spinner-border text-primary mb-4"
                        style={{
                            width: '3.5rem',
                            height: '3.5rem',
                        }}
                        aria-hidden="true"
                    />

                    {/* Título principal de la pantalla. */}
                    <h2 className="h3 mb-3">
                        {title}
                    </h2>

                    {/* Mensaje de la operación actual. */}
                    <p className="fw-semibold text-secondary mb-2">
                        {message}
                    </p>

                    {/* Descripción adicional para el usuario. */}
                    <p className="small text-muted mb-0">
                        {description}
                    </p>

                </div>

            </div>

        </div>

    );
}

/**
 * Exportamos el componente para poder utilizarlo
 * desde cualquier página de nuestra aplicación.
 */
export default LoadingScreen;