// src/components/Header.tsx
import React from "react";
import "../styles/Header.css"; // Importa tu CSS para el Header

interface HeaderProps {
  title: string;
  description: string;
  portadaPrincipal: string;
}

const Header: React.FC<HeaderProps> = ({ title, description, portadaPrincipal }) => {
  return (
    <header>
      <img
        src={portadaPrincipal.replace("/public", "")}
        alt="Portada"
      />
      <div className="Description">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </header>
  );
};

export default Header;