// src/components/CartsMenu.tsx
import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import "../styles/CartsMenu.css"; 

interface Series {
    id: number;
    title: string;
    portadaMenu: string;
}

useEffect

const CartsMenu: React.FC = () => {
    const [series, setSeries] = useState<Series[]>([]);
    const navigate = useNavigate();
    useEffect(() => {
        fetch("./data.json")
            .then((res) => {
                // Verifica si la respuesta es exitosa
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then(setSeries) // Actualiza el estado con los datos de las series
            .catch((err) => console.error("Error cargando JSON:", err)); // Manejo de errores
    }, []); // El array vacío asegura que el efecto se ejecute solo una vez
    return (
        <div className="card-grid">
            {/* Mapea sobre las series para crear una tarjeta por cada una */}
            {series.map((item) => (
                <div
                    key={item.id} // Clave única para cada elemento de la lista
                    className="card"
                    onClick={() => navigate(`/detalle/${item.id}`)} // Navega a los detalles del item al hacer clic
                >
                    <img src={item.portadaMenu} alt={item.title} className="card-image" />
                    <h3>{item.title}</h3>
                </div>
            ))}
        </div>
    );
}

export default CartsMenu;