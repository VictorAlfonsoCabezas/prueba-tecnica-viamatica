// Importamos createContext desde React.
//
// Esta función permite crear un contexto
// para compartir información entre componentes.
import { createContext } from 'react';

/**
 * Contexto global de autenticación.
 *
 * Permitirá compartir:
 *
 * - Usuario autenticado.
 * - Estado de la sesión.
 * - Estado de carga.
 * - Función de inicio de sesión.
 * - Función de cierre de sesión.
 *
 * Inicializamos con null porque todavía
 * no existe un proveedor de autenticación.
 */
export const AuthContext = createContext(null);