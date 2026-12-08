// Importamos useState para administrar los estados
// internos del formulario de inicio de sesión.
import { useState } from 'react';

import { Link } from 'react-router-dom';

// Importamos nuestro hook personalizado para acceder
// a las funciones globales de autenticación.
import { useAuth } from '../../hooks/useAuth';


/**
 * Componente de inicio de sesión.
 *
 * Responsabilidades:
 *
 * - Capturar las credenciales del usuario.
 * - Validar los campos del formulario.
 * - Consumir el contexto de autenticación.
 * - Mostrar mensajes de error.
 * - Mostrar u ocultar la contraseña.
 * - Evitar envíos simultáneos del formulario.
 */
export default function Login() {

    /*
    |--------------------------------------------------------------------------
    | Contexto de autenticación
    |--------------------------------------------------------------------------
    */

    // Recuperamos la función login y los posibles
    // errores relacionados con la sesión.
    const { login, sessionError } = useAuth();


    /*
    |--------------------------------------------------------------------------
    | Estados del formulario
    |--------------------------------------------------------------------------
    */

    // Almacena las credenciales ingresadas.
    const [credentials, setCredentials] = useState({
        login: '',
        password: '',
    });

    // Almacena los errores individuales de cada campo.
    const [errors, setErrors] = useState({});

    // Almacena los errores generales de autenticación.
    const [generalError, setGeneralError] = useState('');

    // Controla la visibilidad de la contraseña.
    const [showPassword, setShowPassword] = useState(false);

    // Indica si existe una petición de login en proceso.
    const [submitting, setSubmitting] = useState(false);


    /*
    |--------------------------------------------------------------------------
    | Manejar cambios del formulario
    |--------------------------------------------------------------------------
    */

    /**
     * Actualiza el campo modificado por el usuario.
     *
     * @param {Object} event Evento del input.
     */
    const handleChange = (event) => {

        // Recuperamos el nombre y valor del campo.
        const { name, value } = event.target;

        // Actualizamos únicamente el campo modificado,
        // conservando los demás valores del formulario.
        setCredentials((previous) => ({
            ...previous,
            [name]: value,
        }));

        // Eliminamos el error anterior del campo.
        setErrors((previous) => ({
            ...previous,
            [name]: undefined,
        }));

        // Limpiamos el mensaje general anterior.
        setGeneralError('');

    };


    /*
    |--------------------------------------------------------------------------
    | Validar formulario
    |--------------------------------------------------------------------------
    */

    /**
     * Realiza las validaciones básicas del frontend.
     *
     * Laravel continuará siendo responsable de
     * las validaciones definitivas de seguridad.
     *
     * @returns {Object} Errores encontrados.
     */
    const validateForm = () => {

        // Objeto temporal para almacenar errores.
        const validationErrors = {};

        // Validar que el usuario o correo sea obligatorio.
        if (!credentials.login.trim()) {

            validationErrors.login =
                'Ingrese su usuario o correo electrónico.';

        } else if (credentials.login.trim().length > 255) {

            validationErrors.login =
                'El usuario no puede superar 255 caracteres.';

        }

        // Validar que la contraseña sea obligatoria.
        if (!credentials.password) {

            validationErrors.password =
                'Ingrese su contraseña.';

        } else if (credentials.password.length > 72) {

            validationErrors.password =
                'La contraseña no puede superar 72 caracteres.';

        }

        // Retornamos los errores encontrados.
        return validationErrors;

    };


    /*
    |--------------------------------------------------------------------------
    | Procesar errores de autenticación
    |--------------------------------------------------------------------------
    */

    /**
     * Interpreta los errores enviados por Laravel.
     *
     * @param {Object} error Error de Axios.
     */
    const handleLoginError = (error) => {

        // Recuperamos el código HTTP.
        const status = error.response?.status;

        // Recuperamos el contenido de la respuesta.
        const response = error.response?.data;

        // Mensaje enviado por el backend.
        const message = response?.message;

        // Evaluamos el código HTTP recibido.
        switch (status) {

            case 401:

                // Credenciales incorrectas.
                setGeneralError(
                    message || 'Usuario o contraseña incorrectos.'
                );

                break;

            case 403:

                // Cuenta bloqueada o inactiva.
                setGeneralError(
                    message || 'Su cuenta no se encuentra habilitada.'
                );

                break;

            case 409:

                // El usuario ya posee una sesión activa.
                setGeneralError(
                    message || 'El usuario ya tiene una sesión activa.'
                );

                break;

            case 422: {

                // Laravel devuelve los errores de validación
                // agrupados por el nombre de cada campo.
                const backendErrors = response?.errors || {};

                // Transformamos los arreglos de mensajes
                // en mensajes individuales para cada input.
                const fieldErrors = {};

                Object.entries(backendErrors).forEach(
                    ([field, messages]) => {

                        fieldErrors[field] = Array.isArray(messages)
                            ? messages[0]
                            : messages;

                    }
                );

                // Actualizamos los errores del formulario.
                setErrors(fieldErrors);

                // Mostramos un mensaje general de validación.
                setGeneralError(
                    message || 'Verifique los datos ingresados.'
                );

                break;

            }

            case 429:

                // Se superó el límite de peticiones.
                setGeneralError(
                    message ||
                    'Demasiados intentos. Espere antes de continuar.'
                );

                break;

            default:

                // Si no existe respuesta HTTP,
                // puede tratarse de un problema de conexión.
                if (!error.response) {

                    setGeneralError(
                        error.code === 'ECONNABORTED'
                            ? 'El servidor tardó demasiado en responder.'
                            : 'No fue posible completar el inicio de sesión.'
                    );

                } else {

                    // Error interno u otro código HTTP.
                    setGeneralError(
                        'Ocurrió un error inesperado. Intente nuevamente.'
                    );

                }

                break;

        }

    };


    /*
    |--------------------------------------------------------------------------
    | Enviar formulario
    |--------------------------------------------------------------------------
    */

    /**
     * Procesa el inicio de sesión.
     *
     * @param {Object} event Evento del formulario.
     */
    const handleSubmit = async (event) => {

        // Evitamos que el navegador recargue la página.
        event.preventDefault();

        // Evitamos peticiones simultáneas.
        if (submitting) {
            return;
        }

        // Limpiamos los errores anteriores.
        setErrors({});
        setGeneralError('');

        // Ejecutamos las validaciones del frontend.
        const validationErrors = validateForm();

        // Verificamos si existen errores.
        if (Object.keys(validationErrors).length > 0) {

            setErrors(validationErrors);

            return;

        }

        // Activamos el indicador de carga.
        setSubmitting(true);

        try {

            // Ejecutamos el login mediante AuthContext.
            //
            // AuthContext será responsable de almacenar
            // el token y actualizar el usuario autenticado.
            await login({

                login: credentials.login.trim(),

                password: credentials.password,

            });

        } catch (error) {

            // Procesamos los errores enviados por Laravel.
            handleLoginError(error);

        } finally {

            // Finalizamos el indicador de carga,
            // independientemente del resultado.
            setSubmitting(false);

        }

    };


    /*
    |--------------------------------------------------------------------------
    | Interfaz gráfica
    |--------------------------------------------------------------------------
    */

    return (

        <main className="container min-vh-100 d-flex
                         justify-content-center
                         align-items-center py-4">

            <div
                className="card border-0 shadow-sm w-100"
                style={{ maxWidth: '450px' }}
            >

                <div className="card-body p-4 p-md-5">

                    {/* Encabezado de la aplicación */}

                    <div className="text-center mb-4">

                        <i className="bi bi-shield-check
                                      display-1 text-primary">
                        </i>

                        <h1 className="mt-3">
                            Viamatica
                        </h1>

                        <p className="text-muted">
                            Sistema de administración de usuarios
                        </p>

                    </div>

                    <hr />

                    {/* Título del formulario */}

                    <div className="text-center my-4">

                        <h2 className="h4">
                            Iniciar sesión
                        </h2>

                        <p className="text-muted small">
                            Ingresa tus credenciales para continuar
                        </p>

                    </div>


                    {/* Errores relacionados con la sesión */}

                    {sessionError && !generalError && (

                        <div
                            className="alert alert-warning"
                            role="alert"
                        >

                            <i className="bi bi-info-circle me-2"></i>

                            {sessionError}

                        </div>

                    )}


                    {/* Errores generales de autenticación */}

                    {generalError && (

                        <div
                            className="alert alert-danger"
                            role="alert"
                        >

                            <i className="bi bi-exclamation-circle me-2">
                            </i>

                            {generalError}

                        </div>

                    )}


                    {/* Formulario de inicio de sesión */}

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                    >

                        {/* Campo de usuario o correo */}

                        <div className="mb-3">

                            <label
                                htmlFor="login"
                                className="form-label fw-semibold"
                            >

                                Usuario o correo electrónico

                            </label>

                            <div className="input-group">

                                <span className="input-group-text">

                                    <i className="bi bi-person"></i>

                                </span>

                                <input
                                    type="text"
                                    id="login"
                                    name="login"
                                    className={`form-control ${
                                        errors.login ? 'is-invalid' : ''
                                    }`}
                                    placeholder="Ingrese su usuario"
                                    value={credentials.login}
                                    onChange={handleChange}
                                    autoComplete="username"
                                    maxLength={255}
                                    disabled={submitting}
                                    aria-invalid={Boolean(errors.login)}
                                    aria-describedby={
                                        errors.login
                                            ? 'login-error'
                                            : undefined
                                    }
                                    required
                                />

                            </div>

                            {/* Error del campo login */}

                            {errors.login && (

                                <div
                                    id="login-error"
                                    className="text-danger small mt-1"
                                >

                                    {errors.login}

                                </div>

                            )}

                        </div>


                        {/* Campo de contraseña */}

                        <div className="mb-4">

                            <label
                                htmlFor="password"
                                className="form-label fw-semibold"
                            >

                                Contraseña

                            </label>

                            <div className="input-group">

                                <span className="input-group-text">

                                    <i className="bi bi-lock"></i>

                                </span>

                                <input
                                    type={
                                        showPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    id="password"
                                    name="password"
                                    className={`form-control ${
                                        errors.password
                                            ? 'is-invalid'
                                            : ''
                                    }`}
                                    placeholder="Ingrese su contraseña"
                                    value={credentials.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    maxLength={72}
                                    disabled={submitting}
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password
                                            ? 'password-error'
                                            : undefined
                                    }
                                    required
                                />


                                {/* Mostrar u ocultar contraseña */}

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() =>
                                        setShowPassword(
                                            (previous) => !previous
                                        )
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Ocultar contraseña'
                                            : 'Mostrar contraseña'
                                    }
                                    disabled={submitting}
                                >

                                    <i
                                        className={
                                            showPassword
                                                ? 'bi bi-eye-slash'
                                                : 'bi bi-eye'
                                        }
                                    ></i>

                                </button>

                            </div>


                            {/* Error del campo contraseña */}

                            {errors.password && (

                                <div
                                    id="password-error"
                                    className="text-danger small mt-1"
                                >

                                    {errors.password}

                                </div>

                            )}

                        </div>


                        {/* Botón de inicio de sesión */}

                        <button
                            type="submit"
                            className="btn btn-primary w-100 py-2"
                            disabled={submitting}
                        >

                            {submitting ? (

                                <>

                                    <span
                                        className="spinner-border
                                                   spinner-border-sm me-2"
                                        aria-hidden="true"
                                    ></span>

                                    Iniciando sesión...

                                </>

                            ) : (

                                <>

                                    <i className="bi bi-box-arrow-in-right me-2">
                                    </i>

                                    Iniciar sesión

                                </>

                            )}

                        </button>

                    </form>

                    <div className="text-center mt-3">
                        <Link
                            to="/forgot-password"
                            className="text-decoration-none"
                        >
                            ¿Olvidaste tu contraseña?
                        </Link>

                    </div>

                    <hr className="mt-4" />

                    {/* Pie de página */}

                    <p className="text-center text-muted small mb-0">

                        Sistema de gestión de usuarios
                        <br />
                        Laravel + React

                    </p>

                </div>

            </div>

        </main>

    );

}