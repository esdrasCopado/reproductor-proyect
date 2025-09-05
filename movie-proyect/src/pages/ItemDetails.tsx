import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import EpisodeListItem from "../components/EpisodeListItem";
import Header from "../components/Header";
import NavBar from "../components/NavBar";

interface Episode {
    episodeNumber: number;
    src: string;
    portadaEpisode: string;
    title: string;
    duration: string;
}

interface SeriesData {
    id: number;
    title: string;
    description: string;
    portadaMenu: string;
    portadaPrincipal: string;
    episodes: Episode[];
}

function ItemDetails() {
    const { id } = useParams();
    const [data, setData] = useState<SeriesData | null>(null);

    useEffect(() => {
        fetch("/data.json")
            .then(res => res.json())
            .then(allData => {
                const found = allData.find((item: SeriesData) => item.id === Number(id));
                setData(found);
            })
            .catch(error => console.error("Error al cargar detalles:", error));
    }, [id]);

    if (!data) return <p>Cargando...</p>;

    return (
        <>
            <NavBar />
            <div className="main_container">
                <Header
                    title={data.title}
                    description={data.description}
                    portadaPrincipal={data.portadaPrincipal}
                />
                <main>
                    <h2>Episodios</h2>
                    <ul className="main_episodesList">
                        {data.episodes.map((ep) => (
                            <EpisodeListItem key={ep.episodeNumber} {...ep} serieId={id!} />
                        ))}
                    </ul>
                </main>
            </div>
        </>

    );
}

export default ItemDetails;
