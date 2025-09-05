// src/components/NavBar.tsx
import React from "react";
import "../styles/NavBar.css"; 
import { FaHome, FaFilm, FaTv, FaFutbol, FaNewspaper, FaGlobe, FaInfoCircle, FaSearch } from 'react-icons/fa';
// Importamos el nuevo icono para LogIn
import { FaUserCircle } from 'react-icons/fa'; // O FaSignInAlt, FaUser, etc.


const NavBar: React.FC = () => {
    return (
        <nav className="navbar">
            <div className="icon">
                {/* Asegúrate de que la ruta de la imagen sea correcta en tu entorno de Vite */}
                {/* Si 'public' está en la raíz del proyecto, el path debería ser '/Assets/logo-min-remaster.PNG' */}
                <img src="../public/Assets/logo-min-remaster.PNG" alt="Logo" />
            </div>
            <ul className="main-nav">
                <li>
                    <a href="/">
                        
                        <span>Inicio</span>
                    </a>
                </li>
                <li>
                    <a href="/detalle/1">
                        
                        <span>Peliculas</span>
                    </a>
                </li>
                <li>
                    <a href="/detalle/1/episodio/1">
                        
                        <span>Series</span>
                    </a>
                </li>
                <li>
                    <a href="/detalle/2/episodio/1">
                        <span>Deportes</span>
                    </a>
                </li>
                <li>
                    <a href="/detalle/3/episodio/1">
                        <span>Noticias</span>
                    </a>
                </li>
            </ul>
            <ul className="secondary-nav">
                <li>
                    <a href="/search">
                        <FaSearch className="nav-icon" /> {/* Icono de Búsqueda */}
                    </a>
                </li>
                <li>
                    {/* CAMBIO AQUÍ: Icono para LogIn */}
                    <a href="/login">
                        <FaUserCircle className="nav-icon" /> {/* Icono de Usuario/LogIn */}
                        <span>LogIn</span>
                    </a>
                </li>
            </ul>
        </nav>
    );
};
export default NavBar;