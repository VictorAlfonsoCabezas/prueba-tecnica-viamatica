// Importamos useContext desde React.
//
// Este hook permite consumir la información
// almacenada dentro de un contexto.
import { useContext } from 'react';

// Importamos nuestro contexto de autenticación.
import { AuthContext } from '../context/authContext';


/**
 * Hook personalizado de autenticación.
 *
 * Permite que cualquier componente acceda
 * fácilmente al estado global de autenticación.
 *
 * @returns {Object}
 */
export function useAuth() {

    // Recuperamos el contenido del contexto.
    const context = useContext(AuthContext);

    // Verificamos que el componente se encuentre
    // dentro del proveedor AuthProvider.
    if (!context) {

        throw new Error(
            'useAuth debe utilizarse dentro de AuthProvider.'
        );

    }

    // Retornamos los estados y funciones
    // disponibles en nuestro contexto.
    return context;

}