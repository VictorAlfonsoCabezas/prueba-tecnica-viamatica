/**
 * Componente reutilizable para mostrar errores.
 *
 * Permite personalizar:
 *
 * - Título del error.
 * - Mensaje del error.
 * - Errores de validación.
 * - Función para reintentar.
 */
function ErrorState({

    title = 'Ocurrió un error',

    message = 'No fue posible completar la operación.',

    validationErrors = {},

    onRetry,

    loading = false,

}) {

    // Convertir los errores de validación
    // en un arreglo de mensajes.
    const messages = Object.values(
        validationErrors ?? {}
    ).flat();


    return (

        <div
            className="alert alert-danger"
            role="alert"
        >

            {/* Título del error. */}
            <h6 className="alert-heading">

                <i
                    className="bi bi-exclamation-triangle me-2"
                    aria-hidden="true"
                />

                {title}

            </h6>


            {/* Mensaje principal. */}
            <p className="mb-2">

                {message}

            </p>


            {/* Mostrar errores de validación,
                únicamente cuando existan. */}

            {messages.length > 0 && (

                <ul className="mb-3">

                    {messages.map((errorMessage, index) => (

                        <li key={`${index}-${errorMessage}`}>

                            {errorMessage}

                        </li>

                    ))}

                </ul>

            )}


            {/* Mostrar el botón solamente cuando
                se recibe una función para reintentar. */}

            {typeof onRetry === 'function' && (

                <button
                    type="button"
                    className="btn btn-outline-danger btn-sm mt-2"
                    onClick={onRetry}
                    disabled={loading}
                >

                    <i
                        className="bi bi-arrow-clockwise me-2"
                        aria-hidden="true"
                    />

                    Reintentar

                </button>

            )}

        </div>

    );

}

export default ErrorState;