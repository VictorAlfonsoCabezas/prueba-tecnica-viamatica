import { useState, useEffect } from 'react';
import userService from '../../services/userService';
import LoadingState from '../common/LoadingState';
import ErrorState from '../common/ErrorState';

const STATUS = {
    ACTIVE: 'Activo',
    INACTIVE: 'Inactivo',
    LOCKED: 'Bloqueado',
};

function UserDetails({ userId, onClose }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Consultar el usuario seleccionado.
    useEffect(() => {

        let active = true;

        userService.getUserById(userId)
            .then(response => {

                if (active) {
                    setUser(response.data);
                }

            })
            .catch(requestError => {

                if (active) {
                    setError(
                        requestError.response?.data?.message ??
                        'No fue posible consultar el usuario.'
                    );
                }

            })
            .finally(() => {

                if (active) {
                    setLoading(false);
                }

            });

        return () => {
            active = false;
        };

    }, [userId]);

    // Información que se mostrará en pantalla.
    const fields = user ? [
        ['ID', user.id],
        ['Primer nombre', user.person?.first_name],
        ['Segundo nombre', user.person?.second_name],
        ['Primer apellido', user.person?.first_last_name],
        ['Segundo apellido', user.person?.second_last_name],
        ['Identificación', user.person?.identification],
        ['Fecha de nacimiento', user.person?.birth_date],
        ['Nombre de usuario', user.username],
        ['Correo electrónico', user.email],
        ['Estado', STATUS[user.status] ?? user.status],
        ['Roles', user.roles?.map(role => role.name).join(', ')],
        ['Intentos fallidos', user.failed_attempts],
    ] : [];

    return (

        <div className="card border-0 shadow-sm mb-4">

            <div className="card-header bg-white d-flex justify-content-between align-items-center">

                <h5 className="mb-0">
                    Información del usuario
                </h5>

                <button
                    type="button"
                    className="btn-close"
                    aria-label="Cerrar"
                    onClick={onClose}
                />

            </div>

            <div className="card-body">

                {loading && (
                    <LoadingState message="Consultando usuario..." />
                )}

                {!loading && error && (
                    <ErrorState message={error} />
                )}

                {!loading && !error && user && (

                    <div className="row g-3">

                        {fields.map(([label, value]) => (

                            <div
                                className="col-12 col-md-6"
                                key={label}
                            >

                                <label className="form-label fw-semibold">
                                    {label}
                                </label>

                                <div className="form-control bg-light">
                                    {value ?? '—'}
                                </div>

                            </div>

                        ))}

                    </div>

                )}

                <div className="text-end mt-4">

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onClose}
                    >
                        Cerrar
                    </button>

                </div>

            </div>

        </div>

    );
}

export default UserDetails;