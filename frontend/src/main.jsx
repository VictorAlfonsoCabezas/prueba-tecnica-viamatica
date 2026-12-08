// Importamos StrictMode para detectar posibles
// problemas durante el desarrollo de React.
import { StrictMode } from 'react';

// Importamos createRoot para renderizar
// nuestra aplicación dentro del navegador.
import { createRoot } from 'react-dom/client';

// Importamos los estilos generales de Bootstrap.
import 'bootstrap/dist/css/bootstrap.min.css';

// Importamos los componentes JavaScript de Bootstrap.
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Importamos la librería de iconos.
import 'bootstrap-icons/font/bootstrap-icons.css';

// Importamos nuestros estilos personalizados.
import './index.css';

// Importamos el componente principal.
import App from './App.jsx';

// Renderizamos la aplicación dentro del elemento
// HTML identificado con el id "root".
createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>
);