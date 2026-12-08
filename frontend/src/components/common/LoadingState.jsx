/**
 * Componente reutilizable para mostrar
 * el estado de carga de una operación.
 *
 * Puede utilizarse en cualquier módulo.
 */
function LoadingState({
    message = 'Cargando información...',
}) {

    return (

        <div
            className="text-center py-5"
            role="status"
            aria-live="polite"
        >

            {/* Indicador de carga de Bootstrap. */}
            <div
                className="spinner-border text-primary mb-3"
                aria-hidden="true"
            />

            {/* Mensaje personalizado. */}
            <p className="text-muted mb-0">

                {message}

            </p>

        </div>

    );

}

export default LoadingState;