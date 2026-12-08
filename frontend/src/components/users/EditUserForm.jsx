import { useState, useEffect } from 'react';
import userService from '../../services/userService';
import LoadingState from '../common/LoadingState';
import ErrorState from '../common/ErrorState';

// Campos permitidos por UpdateUserRequest de Laravel.
const fields = [
    {
        name: 'first_name',
        label: 'Primer nombre',
        required: true,
        maxLength: 60,
    },
    {
        name: 'second_name',
        label: 'Segundo nombre',
        maxLength: 60,
    },
    {
        name: 'first_last_name',
        label: 'Primer apellido',
        required: true,
        maxLength: 60,
    },
    {
        name: 'second_last_name',
        label: 'Segundo apellido',
        maxLength: 60,
    },
    {
        name: 'identification',
        label: 'Identificación',
        required: true,
        maxLength: 10,
    },
    {
        name: 'birth_date',
        label: 'Fecha de nacimiento',
        type: 'date',
    },
    {
        name: 'username',
        label: 'Nombre de usuario',
        required: true,
        minLength: 8,
        maxLength: 20,
    },
];

// Campos restringidos cuando se edita el perfil propio.
const RESTRICTED_FIELDS = [
    'identification',
    'username',
];

function EditUserForm({
    userId,
    onSuccess,
    onCancel,
    ownProfile = false,
}) {

    const [form, setForm] = useState(null);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [errors, setErrors] = useState({});

    // Consultar los datos actuales del usuario.
    useEffect(() => {

        let active = true;

        userService.getUserById(userId)

            .then(response => {

                if (!active) return;

                const user = response.data;

                setForm({
                    first_name: user.person?.first_name ?? '',
                    second_name: user.person?.second_name ?? '',
                    first_last_name: user.person?.first_last_name ?? '',
                    second_last_name: user.person?.second_last_name ?? '',
                    identification: user.person?.identification ?? '',
                    birth_date: user.person?.birth_date?.slice(0, 10) ?? '',
                    username: user.username ?? '',
                });

                setEmail(user.email ?? '');

                setError('');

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

    // Actualizar los campos del formulario.
    const handleChange = event => {

        const { name, value } = event.target;

        // Impedir cambios en campos restringidos.
        if (
            ownProfile &&
            RESTRICTED_FIELDS.includes(name)
        ) {
            return;
        }

        setForm(previous => ({
            ...previous,
            [name]: value,
        }));

        setErrors(previous => ({
            ...previous,
            [name]: undefined,
        }));

    };

    // Guardar los cambios en Laravel.
    const handleSubmit = async event => {

        event.preventDefault();

        if (saving || !form) return;

        setSaving(true);
        setErrors({});
        setError('');

        try {

            const payload = {
                ...form,
                first_name: form.first_name.trim(),
                second_name: form.second_name.trim() || null,
                first_last_name: form.first_last_name.trim(),
                second_last_name: form.second_last_name.trim() || null,
                birth_date: form.birth_date || null,
            };

            // Excluir los campos prohibidos al editar
            // el perfil propio.
            if (ownProfile) {

                delete payload.identification;
                delete payload.username;

            }

            const response = await userService.updateUser(
                userId,
                payload
            );

            await onSuccess?.(response);

        } catch (requestError) {

            if (requestError.response?.status === 422) {

                setErrors(
                    requestError.response.data.errors ?? {}
                );

            }

            setError(
                requestError.response?.data?.message ??
                'No fue posible actualizar el usuario.'
            );

        } finally {

            setSaving(false);

        }

    };

    return (

        <div className="card border-0 shadow-sm mb-4">

            <div className="card-header bg-white py-3">

                <h5 className="mb-0">

                    {ownProfile
                        ? 'Editar mi perfil'
                        : 'Editar usuario'
                    }

                </h5>

            </div>

            <div className="card-body">

                {loading && (

                    <LoadingState
                        message="Consultando usuario..."
                    />

                )}

                {error && (

                    <ErrorState message={error} />

                )}

                {!loading && form && (

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            {fields.map(field => {

                                const readOnly =
                                    ownProfile &&
                                    RESTRICTED_FIELDS.includes(
                                        field.name
                                    );

                                return (

                                    <div
                                        className="col-12 col-md-6"
                                        key={field.name}
                                    >

                                        <label
                                            htmlFor={`edit-${field.name}`}
                                            className="form-label"
                                        >

                                            {field.label}

                                            {field.required && !readOnly && (

                                                <span className="text-danger">
                                                    {' *'}
                                                </span>

                                            )}

                                        </label>

                                        <input
                                            id={`edit-${field.name}`}
                                            name={field.name}
                                            type={field.type ?? 'text'}
                                            value={form[field.name]}
                                            onChange={handleChange}
                                            required={
                                                field.required &&
                                                !readOnly
                                            }
                                            minLength={field.minLength}
                                            maxLength={field.maxLength}
                                            disabled={saving}
                                            readOnly={readOnly}
                                            aria-invalid={
                                                Boolean(errors[field.name])
                                            }
                                            className={`form-control ${
                                                errors[field.name]
                                                    ? 'is-invalid'
                                                    : ''
                                            } ${
                                                readOnly
                                                    ? 'bg-light'
                                                    : ''
                                            }`}
                                        />

                                        {readOnly && (

                                            <small className="text-muted">

                                                Campo de solo lectura.

                                            </small>

                                        )}

                                        {errors[field.name] && (

                                            <div className="invalid-feedback">

                                                {errors[field.name][0]}

                                            </div>

                                        )}

                                    </div>

                                );

                            })}

                            {/* Correo electrónico de solo lectura. */}
                            <div className="col-12 col-md-6">

                                <label
                                    htmlFor="edit-email"
                                    className="form-label"
                                >

                                    Correo electrónico

                                </label>

                                <input
                                    id="edit-email"
                                    type="email"
                                    className="form-control bg-light"
                                    value={email}
                                    readOnly
                                />

                                <small className="text-muted">

                                    Campo de solo lectura.

                                </small>

                            </div>

                            {/* Botones del formulario. */}
                            <div className="col-12 d-flex justify-content-end gap-2">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={onCancel}
                                    disabled={saving}
                                >

                                    Cancelar

                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={saving}
                                >

                                    {saving
                                        ? 'Guardando...'
                                        : 'Guardar cambios'
                                    }

                                </button>

                            </div>

                        </div>

                    </form>

                )}

                {!loading && !form && (

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onCancel}
                    >

                        Cerrar

                    </button>

                )}

            </div>

        </div>

    );
}

export default EditUserForm;