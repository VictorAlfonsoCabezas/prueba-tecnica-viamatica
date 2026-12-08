import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import authService from '../../services/authService';

export default function ResetPassword() {

    // Obtener los parámetros del enlace de recuperación.
    const [searchParams] = useSearchParams();

    const email = searchParams.get('email') || '';
    const token = searchParams.get('token') || '';

    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (submitting || message) return;

        setError('');

        // Validar el enlace de recuperación.
        if (!token || !email) {
            setError('El enlace de recuperación es inválido.');
            return;
        }

        // Validar las reglas de contraseña.
        if (
            password.length < 8 ||
            !/[A-Z]/.test(password) ||
            !/[^\p{L}\p{N}\s]/u.test(password) ||
            /\s/.test(password)
        ) {
            setError(
                'La contraseña debe tener al menos 8 caracteres, una mayúscula, un signo y no contener espacios.'
            );
            return;
        }

        if (password !== confirmation) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        setSubmitting(true);

        try {

            const response = await authService.resetPassword({
                email,
                token,
                password,
                password_confirmation: confirmation,
            });

            setMessage(response.message);
            setPassword('');
            setConfirmation('');

        } catch (error) {

            const response = error.response?.data;

            setError(
                response?.errors?.password?.[0] ||
                response?.errors?.token?.[0] ||
                response?.errors?.email?.[0] ||
                response?.message ||
                'No fue posible actualizar la contraseña.'
            );

        } finally {

            setSubmitting(false);
        }
    };

    return (
        <main className="container min-vh-100 d-flex
                         justify-content-center
                         align-items-center py-4">

            <div
                className="card border-0 shadow-sm w-100"
                style={{ maxWidth: '450px' }}
            >
                <div className="card-body p-4 p-md-5">

                    <div className="text-center mb-4">

                        <i className="bi bi-key display-1 text-primary"></i>

                        <h1 className="h3 mt-3">
                            Nueva contraseña
                        </h1>

                    </div>

                    {message && (
                        <div className="alert alert-success" role="status">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    {(!token || !email) && (
                        <div className="alert alert-warning" role="alert">
                            El enlace de recuperación es inválido.
                            <div className="mt-2">
                                <Link to="/forgot-password">
                                    Solicitar un nuevo enlace
                                </Link>
                            </div>
                        </div>
                    )}

                    {!message && token && email && (

                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">

                                <label
                                    htmlFor="email"
                                    className="form-label"
                                >
                                    Correo electrónico
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    className="form-control"
                                    value={email}
                                    readOnly
                                />

                            </div>

                            <div className="mb-3">

                                <label
                                    htmlFor="password"
                                    className="form-label"
                                >
                                    Nueva contraseña
                                </label>

                                <input
                                    id="password"
                                    type="password"
                                    className="form-control"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                    disabled={submitting}
                                    required
                                />

                                <div className="form-text">
                                    Mínimo 8 caracteres, una mayúscula,
                                    un signo y sin espacios.
                                </div>

                            </div>

                            <div className="mb-3">

                                <label
                                    htmlFor="confirmation"
                                    className="form-label"
                                >
                                    Confirmar contraseña
                                </label>

                                <input
                                    id="confirmation"
                                    type="password"
                                    className="form-control"
                                    value={confirmation}
                                    onChange={(e) => setConfirmation(e.target.value)}
                                    autoComplete="new-password"
                                    disabled={submitting}
                                    required
                                />

                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={submitting}
                            >
                                {submitting
                                    ? 'Guardando...'
                                    : 'Actualizar contraseña'}
                            </button>

                        </form>
                    )}

                    <div className="text-center mt-4">
                        <Link to="/login">
                            Volver al inicio de sesión
                        </Link>
                    </div>

                </div>
            </div>
        </main>
    );
}