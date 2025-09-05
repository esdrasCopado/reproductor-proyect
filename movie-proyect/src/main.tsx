import React from 'react';
import ReactDOM from 'react-dom/client'; // Para React 18+
import App from './App'; // Importa tu componente principal App
import { BrowserRouter } from 'react-router-dom';

// Encuentra el elemento HTML donde montar tu aplicación (generalmente un <div id="root">)
const rootElement = document.getElementById('root');

if (rootElement) {
    // Crea un "root" de React
    const root = ReactDOM.createRoot(rootElement);

    // Renderiza tu componente principal App dentro del StrictMode de React
    root.render(
        <React.StrictMode>
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </React.StrictMode>
    );
} else {
    console.error("No se encontró el elemento 'root'. Asegúrate de que tu index.html tiene <div id=\"root\"></div>");
}