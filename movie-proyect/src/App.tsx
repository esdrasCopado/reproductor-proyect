// src/App.tsx
import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import ItemDetails from "./pages/ItemDetails";
import VideoReproducerPage from "./pages/VideoReproducerPage";
import NavBar from "./components/NavBar";
import CartsMenu from "./components/CartsMenu";
import "./App.css";

// Define la interfaz para las series
interface Series {
  id: number;
  title: string;
  portadaMenu: string;
}

// Componente Home que muestra la barra de navegación y la cuadrícula de tarjetas
function Home() {


  return (
    // Se utiliza un Fragmento de React (<></>) para retornar múltiples elementos hermanos
    <>
      <NavBar /> {/* Barra de navegación */}
      <CartsMenu /> {/* Cuadrícula de tarjetas con series */}
    </>
  );
}

// Componente principal de la aplicación que define las rutas
export default function App() {
  return (
    <Routes>
      {/* Ruta para la página de inicio */}
      <Route path="/" element={<Home />} />
      {/* Ruta para los detalles de un item, con un parámetro de ID */}
      <Route path="/detalle/:id" element={<ItemDetails />} />
      {/* Ruta para el reproductor de video, con parámetros de ID y número de episodio */}
      <Route path="/detalle/:id/episodio/:episodeNumber" element={<VideoReproducerPage />} />
    </Routes>
  );
}