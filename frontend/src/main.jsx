// Importamos StrictMode para detectar posibles
// problemas durante el desarrollo.
import { StrictMode } from 'react';

// Importamos createRoot para renderizar React.
import { createRoot } from 'react-dom/client';

// Importamos los estilos de Bootstrap.
import 'bootstrap/dist/css/bootstrap.min.css';

// Importamos los componentes JavaScript de Bootstrap.
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Importamos Bootstrap Icons.
import 'bootstrap-icons/font/bootstrap-icons.css';

// Importamos nuestros estilos personalizados.
import './index.css';

// Importamos el componente principal.
import App from './App.jsx';

// Importamos nuestro proveedor de autenticación.
import { AuthProvider } from './context/AuthContext.jsx';


// Renderizamos nuestra aplicación.
createRoot(document.getElementById('root')).render(

    <StrictMode>

        {/* Proveedor global de autenticación */}

        <AuthProvider>

            {/* Todos los componentes dentro de App
                podrán utilizar nuestro hook useAuth. */}

            <App />

        </AuthProvider>

    </StrictMode>

);