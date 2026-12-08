import { useState } from 'react';
import { Link } from 'react-router-dom';
import authService from '../../services/authService';

export default function ForgotPassword() {

    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (submitting) return;

        setError('');
        setMessage('');
        setSubmitting(true);

        try {

            const response = await authService.forgotPassword(
                email.trim()
            );

            setMessage(response.message);

        } catch (error) {

            setError(
                error.response?.data?.errors?.email?.[0] ||
                error.response?.data?.message ||
                'No fue posible procesar la solicitud.'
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

                        <i className="bi bi-shield-lock display-1 text-primary"></i>

                        <h1 className="h3 mt-3">
                            Recuperar contraseña
                        </h1>

                        <p className="text-muted">
                            Ingresa tu correo electrónico.
                        </p>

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

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">

                            <label
                                htmlFor="email"
                                className="form-label fw-semibold"
                            >
                                Correo electrónico
                            </label>

                            <input
                                type="email"
                                id="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                maxLength={255}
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
                                ? 'Enviando...'
                                : 'Recuperar contraseña'}
                        </button>

                    </form>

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