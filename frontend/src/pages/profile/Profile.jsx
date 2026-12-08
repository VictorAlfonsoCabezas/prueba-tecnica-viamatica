import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import EditUserForm from '../../components/users/EditUserForm';

function Profile() {

    // Obtener el usuario autenticado y la función
    // para actualizar la información de la sesión.
    const {
        user,
        restoreSession,
    } = useAuth();

    const navigate = useNavigate();

    // Actualizar la información del usuario después
    // de guardar correctamente los cambios.
    const handleSuccess = async response => {

        window.alert(
            response.message ||
            'Perfil actualizado correctamente.'
        );

        // Recuperar los datos actualizados desde Laravel.
        await restoreSession();

        // Regresar a la pantalla de bienvenida.
        navigate('/home', {
            replace: true,
        });

    };

    return (

        <div className="container-fluid px-0">

            {/* Encabezado de la página. */}
            <div className="mb-4">

                <h1 className="h3 fw-bold">

                    <i
                        className="bi bi-person-circle me-2"
                        aria-hidden="true"
                    />

                    Mi perfil

                </h1>

                <p className="text-muted">

                    Consulte y actualice su información personal.

                </p>

            </div>

            {/* Reutilizar el formulario de edición. */}
            <EditUserForm
                userId={user.id}
                ownProfile={true}
                onSuccess={handleSuccess}
                onCancel={() => navigate('/home')}
            />

        </div>

    );
}

export default Profile;