import { useState } from 'react';
import userService from '../../services/userService';

// Valores iniciales del formulario.
const INITIAL_FORM = {
    first_name: '',
    second_name: '',
    first_last_name: '',
    second_last_name: '',
    identification: '',
    birth_date: '',
    username: '',
    password: '',
    password_confirmation: '',
};

// Configuración de los campos.
const fields = [
    { name: 'first_name', label: 'Primer nombre', required: true, maxLength: 60 },
    { name: 'second_name', label: 'Segundo nombre', maxLength: 60 },
    { name: 'first_last_name', label: 'Primer apellido', required: true, maxLength: 60 },
    { name: 'second_last_name', label: 'Segundo apellido', maxLength: 60 },
    { name: 'identification', label: 'Identificación', required: true },
    { name: 'birth_date', label: 'Fecha de nacimiento', type: 'date' },
    { name: 'username', label: 'Nombre de usuario', required: true, minLength: 8, maxLength: 20 },
    { name: 'password', label: 'Contraseña', type: 'password', required: true, minLength: 8, maxLength: 72 },
    { name: 'password_confirmation', label: 'Confirmar contraseña', type: 'password', required: true },
];

function CreateUserForm({ onSuccess, onCancel }) {

    const [form, setForm] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Actualizar el campo modificado.
    const handleChange = (event) => {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value,
        }));

        setErrors(previous => ({
            ...previous,
            [name]: undefined,
        }));
    };

    // Enviar el formulario a Laravel.
    const handleSubmit = async (event) => {

        event.preventDefault();

        if (loading) return;

        setErrors({});
        setError('');

        // Validar confirmación de contraseña.
        if (form.password !== form.password_confirmation) {

            setErrors({
                password_confirmation: [
                    'Las contraseñas no coinciden.',
                ],
            });

            return;
        }

        setLoading(true);

        try {

            // Convertir campos opcionales vacíos en null.
            const payload = {
                ...form,
                second_name: form.second_name.trim() || null,
                second_last_name: form.second_last_name.trim() || null,
                birth_date: form.birth_date || null,
            };

            const response = await userService.createUser(payload);

            // Notificar al componente padre.
            onSuccess(response);

        } catch (requestError) {

            // Mostrar errores de validación de Laravel.
            if (requestError.response?.status === 422) {

                setErrors(
                    requestError.response.data.errors ?? {}
                );

            }

            setError(
                requestError.response?.data?.message ??
                'No fue posible registrar el usuario.'
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="card border-0 shadow-sm mb-4">

            <div className="card-header bg-white py-3">

                <h5 className="mb-0">
                    Registrar usuario
                </h5>

            </div>

            <div className="card-body">

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="row g-3">

                        {fields.map(field => (

                            <div
                                className="col-12 col-md-6"
                                key={field.name}
                            >

                                <label
                                    htmlFor={field.name}
                                    className="form-label"
                                >
                                    {field.label}

                                    {field.required && (
                                        <span className="text-danger"> *</span>
                                    )}

                                </label>

                                <input
                                    id={field.name}
                                    name={field.name}
                                    type={field.type ?? 'text'}
                                    value={form[field.name]}
                                    onChange={handleChange}
                                    required={field.required}
                                    minLength={field.minLength}
                                    maxLength={field.maxLength}
                                    disabled={loading}
                                    autoComplete={
                                        field.type === 'password'
                                            ? 'new-password'
                                            : undefined
                                    }
                                    className={`form-control ${
                                        errors[field.name]
                                            ? 'is-invalid'
                                            : ''
                                    }`}
                                />

                                {errors[field.name] && (

                                    <div className="invalid-feedback">
                                        {errors[field.name][0]}
                                    </div>

                                )}

                            </div>

                        ))}

                        <div className="col-12">

                            <small className="text-muted">
                                El correo electrónico se generará automáticamente.
                                El usuario debe tener entre 8 y 20 caracteres,
                                incluir una mayúscula y un número.
                                La contraseña debe tener al menos 8 caracteres,
                                una mayúscula, un carácter especial y no contener espacios.
                            </small>

                        </div>

                        <div className="col-12 d-flex justify-content-end gap-2">

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onCancel}
                                disabled={loading}
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >

                                {loading ? 'Guardando...' : 'Guardar usuario'}

                            </button>

                        </div>

                    </div>

                </form>

            </div>

        </div>

    );
}

export default CreateUserForm;